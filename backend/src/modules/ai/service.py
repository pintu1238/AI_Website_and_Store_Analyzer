"""Generate and persist audit recommendations (fail-soft)."""

from __future__ import annotations

import logging
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from config.settings import get_settings
from modules.ai.fallback import template_recommendations
from modules.ai.ollama_client import OllamaError, chat_json
from modules.ai.prompts import SYSTEM_PROMPT, build_user_prompt
from modules.ai.schemas import RecommendationItem, RecommendationsResponse
from modules.ai.validator import parse_recommendations
from modules.audits.models import Audit, AuditFinding, AuditRecommendation

logger = logging.getLogger(__name__)

SOURCE_OLLAMA = "ollama"
SOURCE_FALLBACK = "template_fallback"
SOURCE_UNAVAILABLE = "unavailable"


def build_evidence_pack(audit: Audit, findings: list[AuditFinding]) -> dict[str, Any]:
    website = getattr(audit, "website", None)
    top = sorted(
        findings,
        key=lambda f: abs(float(getattr(f, "score_impact", 0.0) or 0.0)),
        reverse=True,
    )[:12]
    return {
        "domain": getattr(website, "domain", None),
        "url": getattr(website, "url", None),
        "overall_score": float(audit.overall_score) if audit.overall_score is not None else None,
        "formula_version": audit.formula_version,
        "category_scores": audit.category_scores or {},
        "summary": audit.summary,
        "strengths": (audit.strengths or [])[:8],
        "weaknesses": (audit.weaknesses or [])[:8],
        "findings": [
            {
                "category": f.category,
                "code": f.code,
                "severity": f.severity,
                "title": f.title,
                "detail": (f.detail or "")[:400],
                "checklist_code": (f.evidence or {}).get("checklist_code")
                if isinstance(f.evidence, dict)
                else None,
                "score_impact": f.score_impact,
            }
            for f in top
        ],
    }


def _upsert_row(
    db: Session,
    *,
    audit_id: UUID,
    source: str,
    model: str | None,
    items: list[RecommendationItem],
    raw_response: str | None,
    error_message: str | None = None,
) -> AuditRecommendation:
    row = db.scalar(
        select(AuditRecommendation).where(AuditRecommendation.audit_id == audit_id)
    )
    payload = [item.model_dump() for item in items]
    if row is None:
        row = AuditRecommendation(audit_id=audit_id)
        db.add(row)
    row.source = source
    row.model = model
    row.items = payload
    row.raw_response = raw_response
    row.error_message = error_message
    db.commit()
    db.refresh(row)
    return row


def generate_recommendations_for_audit(db: Session, audit: Audit) -> AuditRecommendation:
    """Create/replace recommendations. Never raises to callers if possible."""
    settings = get_settings()
    findings = list(
        db.scalars(
            select(AuditFinding)
            .where(AuditFinding.audit_id == audit.id)
            .order_by(AuditFinding.score_impact.asc())
        ).all()
    )
    # Prefer missing / negative impact first for templates
    findings_sorted = sorted(
        findings,
        key=lambda f: float(getattr(f, "score_impact", 0.0) or 0.0),
    )

    fallback_items = template_recommendations(findings_sorted)
    if not settings.ollama_enabled:
        return _upsert_row(
            db,
            audit_id=audit.id,
            source=SOURCE_FALLBACK,
            model=None,
            items=fallback_items,
            raw_response=None,
            error_message="ollama_disabled",
        )

    pack = build_evidence_pack(audit, findings)
    last_error: str | None = None
    raw: str | None = None
    for attempt in range(2):
        try:
            raw = chat_json(
                system=SYSTEM_PROMPT,
                user=build_user_prompt(pack),
                settings=settings,
            )
            items = parse_recommendations(raw)
            if not items:
                raise ValueError("empty_items")
            return _upsert_row(
                db,
                audit_id=audit.id,
                source=SOURCE_OLLAMA,
                model=settings.ollama_model,
                items=items,
                raw_response=raw,
            )
        except (OllamaError, ValueError, Exception) as exc:  # noqa: BLE001
            last_error = f"{type(exc).__name__}:{exc}"[:500]
            logger.warning(
                "ollama recommend attempt %s failed for audit %s: %s",
                attempt + 1,
                audit.id,
                last_error,
            )

    return _upsert_row(
        db,
        audit_id=audit.id,
        source=SOURCE_FALLBACK,
        model=settings.ollama_model,
        items=fallback_items,
        raw_response=raw,
        error_message=last_error,
    )


def get_recommendations_for_user(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> RecommendationsResponse:
    from modules.audits.service import _load_audit

    audit = _load_audit(
        db, user_id, audit_id, allow_any_owner=allow_any_owner
    )
    row = db.scalar(
        select(AuditRecommendation).where(AuditRecommendation.audit_id == audit.id)
    )
    if row is None:
        # Lazy generate on read if worker skipped / old audits
        try:
            audit_full = db.scalar(
                select(Audit)
                .where(Audit.id == audit.id)
                .options(selectinload(Audit.website), selectinload(Audit.findings))
            )
            if audit_full is not None:
                row = generate_recommendations_for_audit(db, audit_full)
        except Exception as exc:  # noqa: BLE001
            logger.warning("lazy recommend failed: %s", exc)
            return RecommendationsResponse(
                audit_id=audit_id,
                source=SOURCE_UNAVAILABLE,
                model=None,
                items=[],
                message="AI unavailable — rule-based tips could not be generated.",
            )

    assert row is not None
    items = [RecommendationItem.model_validate(x) for x in (row.items or [])]
    message = None
    if row.source == SOURCE_FALLBACK:
        message = "AI unavailable — showing rule-based tips."
    elif row.source == SOURCE_UNAVAILABLE:
        message = "AI unavailable — rule-based tips."
    return RecommendationsResponse(
        audit_id=audit_id,
        source=row.source,  # type: ignore[arg-type]
        model=row.model,
        items=items,
        message=message,
        created_at=row.created_at,
    )
