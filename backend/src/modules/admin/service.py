from __future__ import annotations

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from config.settings import get_settings
from db.session import check_database_connection
from modules.admin.models import AdminActionLog
from modules.admin.schemas import (
    AdminAuditBrief,
    AdminAuditListItem,
    AdminAuditListResponse,
    AdminLogItem,
    AdminLogListResponse,
    AdminOverviewResponse,
    AdminSystemResponse,
    AdminUserDetailResponse,
    AdminUserListItem,
    AdminUserListResponse,
    AdminWebsiteBrief,
)
from modules.audits.models import Audit
from modules.auth.models import User
from modules.websites.models import Website


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def log_admin_action(
    db: Session,
    *,
    actor_id: UUID,
    action: str,
    target_type: str,
    target_id: str | None = None,
    note: str | None = None,
    meta: dict | None = None,
) -> AdminActionLog:
    row = AdminActionLog(
        actor_id=actor_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
        note=note,
        meta=meta,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def get_overview(db: Session) -> AdminOverviewResponse:
    now = _utcnow()
    day_ago = now - timedelta(days=1)
    week_ago = now - timedelta(days=7)

    users_total = db.scalar(select(func.count()).select_from(User)) or 0
    users_active = (
        db.scalar(select(func.count()).select_from(User).where(User.is_active.is_(True)))
        or 0
    )
    websites_total = (
        db.scalar(
            select(func.count())
            .select_from(Website)
            .where(Website.archived_at.is_(None))
        )
        or 0
    )
    audits_total = db.scalar(select(func.count()).select_from(Audit)) or 0
    audits_today = (
        db.scalar(
            select(func.count()).select_from(Audit).where(Audit.created_at >= day_ago)
        )
        or 0
    )
    audits_7d = (
        db.scalar(
            select(func.count()).select_from(Audit).where(Audit.created_at >= week_ago)
        )
        or 0
    )
    audits_failed_7d = (
        db.scalar(
            select(func.count())
            .select_from(Audit)
            .where(Audit.created_at >= week_ago, Audit.status == "failed")
        )
        or 0
    )
    audits_running = (
        db.scalar(
            select(func.count())
            .select_from(Audit)
            .where(Audit.status.in_(["queued", "pending", "running"]))
        )
        or 0
    )
    avg_raw = db.scalar(
        select(func.avg(Audit.overall_score)).where(
            Audit.created_at >= week_ago,
            Audit.status == "completed",
            Audit.overall_score.is_not(None),
        )
    )
    avg_score = float(avg_raw) if avg_raw is not None else None

    return AdminOverviewResponse(
        users_total=int(users_total),
        users_active=int(users_active),
        websites_total=int(websites_total),
        audits_total=int(audits_total),
        audits_today=int(audits_today),
        audits_7d=int(audits_7d),
        audits_failed_7d=int(audits_failed_7d),
        audits_running=int(audits_running),
        avg_score_7d=round(avg_score, 2) if avg_score is not None else None,
    )


def list_users(
    db: Session,
    *,
    q: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> AdminUserListResponse:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)

    website_count = (
        select(func.count())
        .select_from(Website)
        .where(Website.user_id == User.id, Website.archived_at.is_(None))
        .correlate(User)
        .scalar_subquery()
    )
    audit_count = (
        select(func.count())
        .select_from(Audit)
        .where(Audit.user_id == User.id)
        .correlate(User)
        .scalar_subquery()
    )

    filters = []
    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        filters.append(
            (func.lower(User.email).like(like)) | (func.lower(User.full_name).like(like))
        )

    base = select(User)
    if filters:
        base = base.where(*filters)

    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0

    statement = (
        select(User, website_count.label("websites_count"), audit_count.label("audits_count"))
        .where(*filters)
        .order_by(User.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(statement).all()
    items = [
        AdminUserListItem(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=getattr(user, "role", None) or "user",
            is_active=user.is_active,
            created_at=user.created_at,
            websites_count=int(wc or 0),
            audits_count=int(ac or 0),
        )
        for user, wc, ac in rows
    ]
    return AdminUserListResponse(items=items, total=int(total))


def get_user_detail(db: Session, user_id: UUID) -> AdminUserDetailResponse:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    websites = list(
        db.scalars(
            select(Website)
            .where(Website.user_id == user_id)
            .order_by(Website.created_at.desc())
            .limit(50)
        ).all()
    )
    audits = list(
        db.execute(
            select(Audit, Website.domain)
            .outerjoin(Website, Website.id == Audit.website_id)
            .where(Audit.user_id == user_id)
            .order_by(Audit.created_at.desc())
            .limit(20)
        ).all()
    )

    return AdminUserDetailResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=getattr(user, "role", None) or "user",
        is_active=user.is_active,
        is_verified=user.is_verified,
        created_at=user.created_at,
        websites=[
            AdminWebsiteBrief(
                id=w.id,
                domain=w.domain,
                normalized_url=w.normalized_url,
                status="archived" if w.archived_at else "active",
                created_at=w.created_at,
            )
            for w in websites
        ],
        recent_audits=[
            AdminAuditBrief(
                id=a.id,
                status=a.status,
                overall_score=a.overall_score,
                domain=domain,
                created_at=a.created_at,
                finished_at=a.finished_at,
            )
            for a, domain in audits
        ],
    )


def set_user_active(
    db: Session,
    *,
    actor: User,
    user_id: UUID,
    is_active: bool,
    note: str | None = None,
) -> AdminUserDetailResponse:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if user.id == actor.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change your own active status",
        )
    if getattr(user, "role", None) == "admin" and not is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot disable another admin account",
        )

    previous = user.is_active
    user.is_active = is_active
    db.add(user)
    db.commit()

    log_admin_action(
        db,
        actor_id=actor.id,
        action="user.disable" if not is_active else "user.enable",
        target_type="user",
        target_id=str(user.id),
        note=note,
        meta={"previous": previous, "is_active": is_active, "email": user.email},
    )
    return get_user_detail(db, user_id)


def list_audits(
    db: Session,
    *,
    status_filter: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> AdminAuditListResponse:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)

    filters = []
    if status_filter and status_filter.strip():
        filters.append(Audit.status == status_filter.strip().lower())

    count_stmt = select(func.count()).select_from(Audit)
    if filters:
        count_stmt = count_stmt.where(*filters)
    total = db.scalar(count_stmt) or 0

    statement = (
        select(Audit, User.email, Website.domain)
        .outerjoin(User, User.id == Audit.user_id)
        .outerjoin(Website, Website.id == Audit.website_id)
        .where(*filters)
        .order_by(Audit.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(statement).all()
    items = [
        AdminAuditListItem(
            id=audit.id,
            status=audit.status,
            progress=audit.progress,
            overall_score=audit.overall_score,
            user_email=email,
            domain=domain,
            created_at=audit.created_at,
            finished_at=audit.finished_at,
        )
        for audit, email, domain in rows
    ]
    return AdminAuditListResponse(items=items, total=int(total))


def list_logs(
    db: Session,
    *,
    limit: int = 50,
    offset: int = 0,
) -> AdminLogListResponse:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)
    total = db.scalar(select(func.count()).select_from(AdminActionLog)) or 0
    rows = db.execute(
        select(AdminActionLog, User.email)
        .outerjoin(User, User.id == AdminActionLog.actor_id)
        .order_by(AdminActionLog.created_at.desc())
        .limit(limit)
        .offset(offset)
    ).all()
    items = [
        AdminLogItem(
            id=log.id,
            actor_id=log.actor_id,
            actor_email=email,
            action=log.action,
            target_type=log.target_type,
            target_id=log.target_id,
            note=log.note,
            meta=log.meta,
            created_at=log.created_at,
        )
        for log, email in rows
    ]
    return AdminLogListResponse(items=items, total=int(total))


def get_system_status(db: Session) -> AdminSystemResponse:
    settings = get_settings()
    database: dict = {"status": "ok", "error": None}
    try:
        check_database_connection()
    except Exception as exc:  # noqa: BLE001
        database = {"status": "error", "error": str(exc)}

    redis: dict = {"status": "unknown", "url": settings.redis_url.split("@")[-1]}
    try:
        import redis as redis_lib

        client = redis_lib.from_url(settings.redis_url, socket_connect_timeout=2)
        pong = client.ping()
        redis = {
            "status": "ok" if pong else "error",
            "url": settings.redis_url.split("@")[-1],
        }
    except Exception as exc:  # noqa: BLE001
        redis = {"status": "error", "error": str(exc), "url": settings.redis_url.split("@")[-1]}

    ollama = {
        "enabled": bool(settings.ollama_enabled),
        "base_url": settings.ollama_base_url,
        "model": settings.ollama_model,
        "status": "enabled" if settings.ollama_enabled else "disabled",
    }
    crawl = {
        "max_pages": settings.crawl_max_pages,
        "max_depth": settings.crawl_max_depth,
        "max_seconds": settings.crawl_max_seconds,
        "screenshots_enabled": settings.crawl_screenshots_enabled,
        "stub_mode": settings.crawl_stub_mode,
    }
    return AdminSystemResponse(
        database=database,
        redis=redis,
        ollama=ollama,
        crawl=crawl,
        app_env=settings.app_env,
    )
