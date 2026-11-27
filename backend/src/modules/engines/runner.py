"""Run registered engines and persist findings + category scores."""

from __future__ import annotations

from typing import Callable
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from constants.report import AUDIT_CATEGORY_KEYS
from modules.audits.models import Audit, AuditFinding, AuditPage
from modules.engines.base import AuditEngine, EngineFinding, EngineResult
from modules.engines.scoring import (
    FORMULA_VERSION,
    build_summary,
    compute_overall_score,
)
from modules.engines.behavioral import run_behavioral_probes
from modules.engines.shopify_conversion import shopify_engines
from modules.engines.shopify_detect import assess_store_scan
from utils.heading_case import format_audit_narrative


def default_engines() -> list[AuditEngine]:
    """Shopify conversion checklist only."""
    return list(shopify_engines())


def run_engines(
    db: Session,
    audit: Audit,
    *,
    engines: list[AuditEngine] | None = None,
    on_progress: Callable[[int], None] | None = None,
) -> dict:
    """
    Clear prior findings for this audit, run engines, persist results.
    Returns summary dict for the worker response.
    """
    engine_list = engines if engines is not None else default_engines()
    pages = list(
        db.scalars(select(AuditPage).where(AuditPage.audit_id == audit.id)).all()
    )

    # Layer 2 — one Playwright pass; OR-merged inside detect_present_codes.
    behavioral_present = run_behavioral_probes(audit, pages)
    setattr(audit, "_behavioral_present", behavioral_present)

    db.execute(delete(AuditFinding).where(AuditFinding.audit_id == audit.id))
    db.flush()

    scores: dict[str, float | None] = {key: None for key in AUDIT_CATEGORY_KEYS}
    collected: list[EngineFinding] = []
    engine_summaries: list[dict] = []

    for engine in engine_list:
        result: EngineResult = engine.run(audit, pages)
        if result.score is not None:
            scores[result.category] = float(result.score)
        collected.extend(result.findings)
        engine_summaries.append(
            {
                "category": result.category,
                "score": result.score,
                "findings": len(result.findings),
            }
        )

    summary, strengths, weaknesses = build_summary(scores, collected)
    assessment = assess_store_scan(audit, pages)
    if assessment.notes:
        summary = f"{summary} {' '.join(assessment.notes)}".strip()
        for note in assessment.notes:
            if note not in weaknesses:
                weaknesses.append(note)
        weaknesses = weaknesses[:6]

    overall = compute_overall_score(scores)

    for item in collected:
        title = format_audit_narrative(item.title) or item.title
        detail = (
            format_audit_narrative(item.detail) if item.detail else item.detail
        )
        db.add(
            AuditFinding(
                audit_id=audit.id,
                page_id=item.page_id,
                category=item.category,
                code=item.code,
                severity=item.severity,
                title=title,
                detail=detail,
                evidence=item.evidence,
                score_impact=float(item.score_impact or 0.0),
            )
        )

    audit.category_scores = scores
    audit.formula_version = FORMULA_VERSION
    audit.overall_score = overall
    audit.summary = summary
    audit.strengths = strengths
    audit.weaknesses = weaknesses
    db.add(audit)
    db.commit()

    if on_progress:
        pass

    return {
        "engines": engine_summaries,
        "findings": len(collected),
        "category_scores": scores,
        "overall_score": float(overall) if overall is not None else None,
        "audit_id": str(audit.id),
        "behavioral_present": sorted(behavioral_present),
        "store_assessment": {
            "looks_like_shopify": assessment.looks_like_shopify,
            "confidence": assessment.confidence,
            "signals": assessment.signals,
            "has_product_page": assessment.has_product_page,
            "has_cart_page": assessment.has_cart_page,
            "notes": assessment.notes,
            "warning_code": assessment.warning_code,
        },
    }


def count_findings(db: Session, audit_id: UUID) -> int:
    from sqlalchemy import func

    return int(
        db.scalar(
            select(func.count())
            .select_from(AuditFinding)
            .where(AuditFinding.audit_id == audit_id)
        )
        or 0
    )