from __future__ import annotations

import logging
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload

logger = logging.getLogger(__name__)

from constants.audit import (
    AUDIT_STATUS_CANCELLED,
    AUDIT_STATUS_COMPLETED,
    AUDIT_STATUS_FAILED,
    AUDIT_STATUS_RUNNING,
)
from constants.errors import parse_error_code
from constants.crawl import (
    CRAWL_STAGE_ANALYZE,
    CRAWL_STAGE_FINALIZE,
    CRAWL_STAGE_RECOMMEND,
    CRAWL_STAGE_START,
)
from modules.ai.service import generate_recommendations_for_audit
from db.session import get_session_factory
from modules.audits.models import Audit
# Worker process must import related tables so SQLAlchemy FK mappers resolve.
from modules.auth import models as auth_models  # noqa: F401
from modules.crawl.service import start_crawl
from modules.engines.runner import run_engines
from modules.websites import models as website_models  # noqa: F401
from workers.celery_app import celery_app


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _load_audit(db: Session, audit_id: UUID) -> Audit | None:
    return db.scalar(
        select(Audit)
        .options(joinedload(Audit.job), joinedload(Audit.website))
        .where(Audit.id == audit_id)
    )


def _set_progress(
    db: Session,
    audit_id: UUID,
    progress: int,
    *,
    complete: bool = False,
    warning_message: str | None = None,
) -> None:
    audit = _load_audit(db, audit_id)
    if audit is None:
        return
    if audit.status == AUDIT_STATUS_CANCELLED:
        return
    audit.progress = min(100, max(0, progress))
    audit.status = AUDIT_STATUS_COMPLETED if complete else AUDIT_STATUS_RUNNING
    if complete:
        audit.finished_at = _utcnow()
        if warning_message:
            audit.error_message = warning_message
    if audit.job is not None:
        audit.job.status = audit.status
        if complete and warning_message:
            audit.job.last_error = warning_message
    db.add(audit)
    db.commit()


def _mark_failed(db: Session, audit: Audit, message: str) -> None:
    if audit.status == AUDIT_STATUS_CANCELLED:
        return
    code = parse_error_code(message)
    if code == "cancelled" or message.startswith("cancelled"):
        audit.status = AUDIT_STATUS_CANCELLED
    else:
        audit.status = AUDIT_STATUS_FAILED
    audit.error_message = message
    audit.finished_at = _utcnow()
    if audit.job is not None:
        audit.job.status = audit.status
        audit.job.last_error = message
        audit.job.attempts = (audit.job.attempts or 0) + 1
    db.add(audit)
    db.commit()


@celery_app.task(bind=True, name="audits.run_audit_job")
def run_audit_job(self, audit_id: str) -> dict:
    session_factory = get_session_factory()
    db = session_factory()
    audit_uuid = UUID(audit_id)
    try:
        audit = _load_audit(db, audit_uuid)
        if audit is None:
            return {"ok": False, "error": "audit_not_found"}

        if audit.job is not None:
            audit.job.celery_task_id = self.request.id
            audit.job.attempts = (audit.job.attempts or 0) + 1
            audit.job.status = AUDIT_STATUS_RUNNING
            audit.job.last_error = None

        audit.status = AUDIT_STATUS_RUNNING
        audit.started_at = audit.started_at or _utcnow()
        audit.error_message = None
        audit.progress = CRAWL_STAGE_START
        db.add(audit)
        db.commit()

        def on_progress(value: int) -> None:
            _set_progress(db, audit_uuid, value)

        audit = _load_audit(db, audit_uuid)
        if audit is None:
            return {"ok": False, "error": "audit_missing_mid_run"}

        crawl_result = start_crawl(db, audit, on_progress=on_progress)
        warning = None
        if isinstance(crawl_result, dict):
            warning = crawl_result.get("warning_message")

        audit = _load_audit(db, audit_uuid)
        if audit is None:
            return {"ok": False, "error": "audit_missing_after_crawl"}
        if audit.status == AUDIT_STATUS_CANCELLED:
            return {"ok": False, "error": "cancelled", "audit_id": audit_id}

        _set_progress(db, audit_uuid, CRAWL_STAGE_ANALYZE)
        engine_result = run_engines(db, audit)

        from modules.engines.shopify_detect import merge_warning_message

        assessment = (
            engine_result.get("store_assessment")
            if isinstance(engine_result, dict)
            else None
        )
        if isinstance(assessment, dict):
            warning = merge_warning_message(
                warning,
                warning_code=assessment.get("warning_code"),
                confidence=assessment.get("confidence"),
            )

        # Phase 7 — AI tips (never fail the audit if Ollama is down)
        _set_progress(db, audit_uuid, CRAWL_STAGE_RECOMMEND)
        audit = _load_audit(db, audit_uuid)
        if audit is not None and audit.status != AUDIT_STATUS_CANCELLED:
            try:
                audit_full = db.scalar(
                    select(Audit)
                    .where(Audit.id == audit_uuid)
                    .options(
                        selectinload(Audit.website),
                        selectinload(Audit.findings),
                    )
                )
                if audit_full is not None:
                    generate_recommendations_for_audit(db, audit_full)
            except Exception:  # noqa: BLE001 — AI must not fail audits
                logger.exception(
                    "recommendation generation failed for %s", audit_id
                )

        _set_progress(
            db,
            audit_uuid,
            CRAWL_STAGE_FINALIZE,
            complete=True,
            warning_message=warning,
        )

        return {
            "ok": True,
            "audit_id": audit_id,
            "status": AUDIT_STATUS_COMPLETED,
            "crawl": crawl_result,
            "engines": engine_result,
        }
    except Exception as exc:  # noqa: BLE001 — persist failure for UI
        db.rollback()
        audit = _load_audit(db, audit_uuid)
        if audit is not None:
            _mark_failed(db, audit, str(exc))
        raise
    finally:
        db.close()


def enqueue_audit_job(audit_id: UUID) -> str:
    """Queue the Celery task; returns Celery task id."""
    async_result = run_audit_job.delay(str(audit_id))
    return async_result.id
