import logging
import threading
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from config.settings import audit_runs_on_celery, get_settings
from constants.audit import (
    AUDIT_STATUS_CANCELLED,
    AUDIT_STATUS_COMPLETED,
    AUDIT_STATUS_FAILED,
    AUDIT_STATUS_PENDING,
    AUDIT_STATUS_QUEUED,
    AUDIT_STATUS_RUNNING,
)
from constants.crawl import PAGE_STATUS_FETCHED, PAGE_TYPE_HOME
from modules.audits.models import Audit, AuditFinding, AuditJob, AuditPage
from modules.crawl.page_types import classify_page_type
from modules.crawl.storage import storage_root
from modules.websites.models import Website
from utils.audit_rate_limit import is_audit_rate_limited, record_audit_start
from utils.url_validation import assert_public_website_url

logger = logging.getLogger(__name__)

_TERMINAL_STATUSES = {
    AUDIT_STATUS_COMPLETED,
    AUDIT_STATUS_FAILED,
    AUDIT_STATUS_CANCELLED,
}

_ACTIVE_STATUSES = {
    AUDIT_STATUS_PENDING,
    AUDIT_STATUS_QUEUED,
    AUDIT_STATUS_RUNNING,
}


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _get_owned_website(db: Session, user_id: UUID, website_id: UUID) -> Website:
    website = db.get(Website, website_id)
    if website is None or website.user_id != user_id or website.archived_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Website not found")
    return website


def _load_audit(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> Audit:
    filters = [Audit.id == audit_id]
    if not allow_any_owner:
        filters.append(Audit.user_id == user_id)
    audit = db.scalar(
        select(Audit)
        .options(joinedload(Audit.website), joinedload(Audit.job))
        .where(*filters)
    )
    if audit is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audit not found")
    return audit


def _page_counts(db: Session, audit_id: UUID) -> tuple[int, int]:
    total = db.scalar(
        select(func.count()).select_from(AuditPage).where(AuditPage.audit_id == audit_id)
    )
    fetched = db.scalar(
        select(func.count())
        .select_from(AuditPage)
        .where(
            AuditPage.audit_id == audit_id,
            AuditPage.status == PAGE_STATUS_FETCHED,
        )
    )
    return int(total or 0), int(fetched or 0)


def _attach_page_counts(db: Session, audit: Audit) -> Audit:
    total, fetched = _page_counts(db, audit.id)
    setattr(audit, "pages_count", total)
    setattr(audit, "pages_fetched", fetched)
    return audit


def _attach_page_counts_batch(db: Session, audits: list[Audit]) -> None:
    if not audits:
        return
    audit_ids = [audit.id for audit in audits]
    total_rows = db.execute(
        select(AuditPage.audit_id, func.count())
        .where(AuditPage.audit_id.in_(audit_ids))
        .group_by(AuditPage.audit_id),
    ).all()
    fetched_rows = db.execute(
        select(AuditPage.audit_id, func.count())
        .where(
            AuditPage.audit_id.in_(audit_ids),
            AuditPage.status == PAGE_STATUS_FETCHED,
        )
        .group_by(AuditPage.audit_id),
    ).all()
    totals = {row[0]: int(row[1]) for row in total_rows}
    fetched = {row[0]: int(row[1]) for row in fetched_rows}
    for audit in audits:
        setattr(audit, "pages_count", totals.get(audit.id, 0))
        setattr(audit, "pages_fetched", fetched.get(audit.id, 0))


def _enqueue_celery(db: Session, audit: Audit) -> None:
    from tasks.audit_jobs import enqueue_audit_job, run_audit_job

    settings = get_settings()
    if not audit_runs_on_celery(settings):
        audit_id = str(audit.id)
        if audit.job is not None:
            audit.job.celery_task_id = f"inline:{audit_id}"
            audit.job.status = AUDIT_STATUS_QUEUED
            db.add(audit.job)
            db.commit()

        def _run_inline() -> None:
            try:
                run_audit_job.run(audit_id)
            except Exception:
                logger.exception("Inline audit job failed for %s", audit_id)

        threading.Thread(
            target=_run_inline,
            daemon=True,
            name=f"audit-{audit_id[:8]}",
        ).start()
        return

    task_id = enqueue_audit_job(audit.id)
    if audit.job is not None:
        audit.job.celery_task_id = task_id
        audit.job.status = AUDIT_STATUS_QUEUED
        db.add(audit.job)
        db.commit()


def start_audit_for_website(db: Session, user_id: UUID, website_id: UUID) -> Audit:
    if is_audit_rate_limited(user_id):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many audits started. Please wait a minute and try again.",
        )

    website = _get_owned_website(db, user_id, website_id)
    # Re-check SSRF guards at scan start (DNS can change after website was saved).
    assert_public_website_url(website.url)

    audit = Audit(
        website_id=website.id,
        user_id=user_id,
        status=AUDIT_STATUS_QUEUED,
        progress=0,
    )
    db.add(audit)
    db.flush()

    job = AuditJob(
        audit_id=audit.id,
        status=AUDIT_STATUS_QUEUED,
        attempts=0,
        celery_task_id=None,
    )
    db.add(job)
    db.commit()

    audit = _load_audit(db, user_id, audit.id)
    try:
        _enqueue_celery(db, audit)
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001 — surface broker failures to API
        audit = _load_audit(db, user_id, audit.id)
        audit.status = AUDIT_STATUS_FAILED
        audit.error_message = f"Failed to queue audit job: {exc}"
        audit.finished_at = _utcnow()
        if audit.job is not None:
            audit.job.status = AUDIT_STATUS_FAILED
            audit.job.last_error = str(exc)
        db.add(audit)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Audit worker queue unavailable. Is Redis running?",
        ) from exc

    record_audit_start(user_id)
    return get_audit_for_user(db, user_id, audit.id)


def retry_audit(db: Session, user_id: UUID, audit_id: UUID) -> Audit:
    """Start a new audit for the same website (Day 19 unify with rescan)."""
    audit = _load_audit(db, user_id, audit_id)
    return start_audit_for_website(db, user_id, audit.website_id)


def cancel_audit(db: Session, user_id: UUID, audit_id: UUID) -> Audit:
    audit = _load_audit(db, user_id, audit_id)
    if audit.status in _TERMINAL_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Audit already {audit.status}",
        )
    if audit.status not in _ACTIVE_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Audit cannot be cancelled in its current state",
        )

    task_id = audit.job.celery_task_id if audit.job is not None else None
    audit.status = AUDIT_STATUS_CANCELLED
    audit.error_message = "cancelled: Audit cancelled by user"
    audit.finished_at = _utcnow()
    if audit.job is not None:
        audit.job.status = AUDIT_STATUS_CANCELLED
        audit.job.last_error = audit.error_message
    db.add(audit)
    db.commit()

    if task_id:
        try:
            from workers.celery_app import celery_app

            celery_app.control.revoke(task_id, terminate=False)
        except Exception:  # noqa: BLE001 — cancel still persisted even if revoke fails
            pass

    return get_audit_for_user(db, user_id, audit.id)


def _attach_findings_preview(db: Session, audit: Audit, *, limit: int = 5) -> Audit:
    severity_rank = {"high": 0, "medium": 1, "low": 2, "info": 3}
    rows = list(
        db.scalars(
            select(AuditFinding)
            .where(AuditFinding.audit_id == audit.id)
            .order_by(AuditFinding.created_at.asc())
        ).all()
    )
    rows.sort(key=lambda row: severity_rank.get(row.severity, 9))
    setattr(audit, "findings_preview", rows[:limit])
    return audit


def get_audit_for_user(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> Audit:
    audit = _load_audit(db, user_id, audit_id, allow_any_owner=allow_any_owner)
    _attach_page_counts(db, audit)
    return _attach_findings_preview(db, audit)


def list_audit_findings(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    category: str | None = None,
    limit: int = 100,
    allow_any_owner: bool = False,
) -> tuple[list[AuditFinding], int]:
    _load_audit(db, user_id, audit_id, allow_any_owner=allow_any_owner)
    filters = [AuditFinding.audit_id == audit_id]
    if category:
        filters.append(AuditFinding.category == category)
    items = list(
        db.scalars(
            select(AuditFinding)
            .where(*filters)
            .order_by(AuditFinding.created_at.asc())
            .limit(limit)
        ).all()
    )
    total = db.scalar(
        select(func.count()).select_from(AuditFinding).where(*filters)
    )
    return items, int(total or 0)


def get_audit_category_report(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    category: str,
    *,
    allow_any_owner: bool = False,
) -> tuple[Audit, list[AuditFinding], int]:
    from constants.findings import SHOPIFY_MISSING_PREFIX
    from constants.report import AUDIT_CATEGORY_KEYS
    from constants.shopify_checklist import group_point_codes

    if category not in AUDIT_CATEGORY_KEYS:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown category",
        )
    audit = get_audit_for_user(
        db, user_id, audit_id, allow_any_owner=allow_any_owner
    )
    items, _total = list_audit_findings(
        db,
        user_id,
        audit_id,
        category=None,
        limit=200,
        allow_any_owner=allow_any_owner,
    )
    group_codes = set(group_point_codes(category))

    def _finding_code(row: AuditFinding) -> str | None:
        evidence = row.evidence if isinstance(row.evidence, dict) else {}
        code = evidence.get("checklist_code")
        if isinstance(code, str) and code:
            return code
        raw = row.code or ""
        if raw.startswith(SHOPIFY_MISSING_PREFIX):
            return raw[len(SHOPIFY_MISSING_PREFIX) :]
        return None

    matched = [
        row
        for row in items
        if row.category == category or _finding_code(row) in group_codes
    ]
    return audit, matched, len(matched)


def list_audits_for_user(
    db: Session,
    user_id: UUID,
    *,
    limit: int | None = None,
) -> tuple[list[Audit], int]:
    count = db.scalar(
        select(func.count()).select_from(Audit).where(Audit.user_id == user_id)
    )
    statement = (
        select(Audit)
        .options(joinedload(Audit.website), joinedload(Audit.job))
        .where(Audit.user_id == user_id)
        .order_by(Audit.created_at.desc())
    )
    if limit is not None:
        statement = statement.limit(limit)
    items = list(db.scalars(statement).unique().all())
    _attach_page_counts_batch(db, items)
    for index, item in enumerate(items):
        if index == 0:
            _attach_findings_preview(db, item)
        else:
            setattr(item, "findings_preview", [])
    return items, int(count or 0)


def list_audit_pages(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> tuple[list[AuditPage], int]:
    _load_audit(db, user_id, audit_id, allow_any_owner=allow_any_owner)
    statement = (
        select(AuditPage)
        .where(AuditPage.audit_id == audit_id)
        .order_by(AuditPage.depth.asc(), AuditPage.created_at.asc())
    )
    items = list(db.scalars(statement).all())
    return items, len(items)


def get_audit_page(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    page_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> AuditPage:
    _load_audit(db, user_id, audit_id, allow_any_owner=allow_any_owner)
    page = db.scalar(
        select(AuditPage).where(
            AuditPage.id == page_id,
            AuditPage.audit_id == audit_id,
        )
    )
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    return page


def _home_page_with_screenshot(db: Session, audit_id: UUID) -> AuditPage | None:
    pages = list(
        db.scalars(
            select(AuditPage).where(
                AuditPage.audit_id == audit_id,
            )
        ).all()
    )
    candidates = [
        page
        for page in pages
        if page.screenshot_bytes or page.screenshot_path
    ]
    home = None
    for page in candidates:
        kind = page.page_type or classify_page_type(
            page.normalized_url or page.url or ""
        )
        if kind == PAGE_TYPE_HOME or page.depth == 0:
            home = page
            break
    if home is None and candidates:
        home = candidates[0]
    return home


def get_home_screenshot_path(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> Path | None:
    """Return filesystem path for the homepage screenshot, or None if unavailable."""
    _load_audit(db, user_id, audit_id, allow_any_owner=allow_any_owner)
    home = _home_page_with_screenshot(db, audit_id)
    if home is None or not home.screenshot_path:
        return None
    path = storage_root() / home.screenshot_path
    if not path.is_file() or path.stat().st_size <= 0:
        return None
    return path


def get_home_screenshot_bytes(
    db: Session,
    user_id: UUID,
    audit_id: UUID,
    *,
    allow_any_owner: bool = False,
) -> bytes:
    """
    Return PNG bytes for the homepage screenshot.
    Prefers DB bytes (works across API/worker hosts), then local disk.
    """
    _load_audit(db, user_id, audit_id, allow_any_owner=allow_any_owner)
    home = _home_page_with_screenshot(db, audit_id)
    if home is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Homepage screenshot not available",
        )
    if home.screenshot_bytes:
        return bytes(home.screenshot_bytes)
    if home.screenshot_path:
        path = storage_root() / home.screenshot_path
        if path.is_file() and path.stat().st_size > 0:
            return path.read_bytes()
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Homepage screenshot file missing",
    )
