from __future__ import annotations

import time
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from config.settings import audit_runs_on_celery, get_settings
from constants.findings import SHOPIFY_MISSING_PREFIX
from constants.shopify_checklist import CHECKLIST_POINT_BY_CODE
from db.session import check_database_connection
from modules.admin.models import AdminActionLog
from modules.admin.schemas import (
    AdminAuditBrief,
    AdminAuditListItem,
    AdminAuditListResponse,
    AdminAuditPipelineItem,
    AdminAuditStats,
    AdminBulkSetActiveResponse,
    AdminChecklistFailItem,
    AdminDayCount,
    AdminFailedAuditItem,
    AdminHealthPill,
    AdminLogItem,
    AdminLogListResponse,
    AdminLogStats,
    AdminOverviewResponse,
    AdminRunningAuditItem,
    AdminScoreBucket,
    AdminSignupItem,
    AdminStatusCount,
    AdminSystemErrorItem,
    AdminSystemPill,
    AdminSystemResponse,
    AdminTopScannerItem,
    AdminUserDetailResponse,
    AdminUserListItem,
    AdminUserListResponse,
    AdminUserStats,
    AdminWebsiteBrief,
)
from modules.audits.models import Audit, AuditFinding
from modules.audits.service import start_audit_for_website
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


def _utc_day_key(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).date().isoformat()


def _empty_day_map(now: datetime, days_back: int = 7) -> dict[str, int]:
    today = now.astimezone(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    return {
        (today - timedelta(days=i)).date().isoformat(): 0
        for i in range(days_back - 1, -1, -1)
    }


_HEALTH_CACHE: tuple[float, list[AdminHealthPill]] | None = None
_HEALTH_TTL_SEC = 30.0
_API_STARTED_AT = time.monotonic()
_APP_VERSION = "0.1.0"


def get_overview(db: Session) -> AdminOverviewResponse:
    now = _utcnow()
    day_ago = now - timedelta(days=1)
    week_start = now.astimezone(timezone.utc).replace(
        hour=0, minute=0, second=0, microsecond=0
    ) - timedelta(days=6)

    # One round-trip for headline counters (Supabase latency dominates).
    stats = db.execute(
        text(
            """
            SELECT
              (SELECT COUNT(*) FROM users) AS users_total,
              (SELECT COUNT(*) FROM users WHERE is_active IS TRUE) AS users_active,
              (SELECT COUNT(*) FROM websites WHERE archived_at IS NULL) AS websites_total,
              (SELECT COUNT(*) FROM audits) AS audits_total,
              (SELECT COUNT(*) FROM audits
                 WHERE status IN ('queued', 'pending', 'running')) AS audits_running
            """
        )
    ).one()
    users_total = int(stats.users_total or 0)
    users_active = int(stats.users_active or 0)
    websites_total = int(stats.websites_total or 0)
    audits_total = int(stats.audits_total or 0)
    audits_running = int(stats.audits_running or 0)

    audit_rows = db.execute(
        select(Audit.created_at, Audit.status, Audit.overall_score).where(
            Audit.created_at >= week_start
        )
    ).all()

    scans_map = _empty_day_map(now)
    score_sums: dict[str, list[float]] = {k: [] for k in scans_map}
    status_counts: dict[str, int] = {}
    audits_today = 0
    audits_failed_7d = 0
    completed_scores: list[float] = []
    bucket_counts = {
        "0–20": 0,
        "21–40": 0,
        "41–60": 0,
        "61–80": 0,
        "81–100": 0,
    }

    for created_at, status_name, overall_score in audit_rows:
        day_key = _utc_day_key(created_at)
        if day_key in scans_map:
            scans_map[day_key] += 1
        status_counts[str(status_name)] = status_counts.get(str(status_name), 0) + 1
        if created_at >= day_ago:
            audits_today += 1
        if status_name == "failed":
            audits_failed_7d += 1
        if status_name == "completed" and overall_score is not None:
            score = float(overall_score)
            completed_scores.append(score)
            if day_key in score_sums:
                score_sums[day_key].append(score)
            if score <= 20:
                bucket_counts["0–20"] += 1
            elif score <= 40:
                bucket_counts["21–40"] += 1
            elif score <= 60:
                bucket_counts["41–60"] += 1
            elif score <= 80:
                bucket_counts["61–80"] += 1
            else:
                bucket_counts["81–100"] += 1

    audits_7d = len(audit_rows)
    avg_score = (
        round(sum(completed_scores) / len(completed_scores), 2) if completed_scores else None
    )

    day_keys = list(scans_map.keys())
    scans_by_day = [AdminDayCount(date=k, count=scans_map[k]) for k in day_keys]
    scans_sparkline = [scans_map[k] for k in day_keys]
    scores_sparkline = [
        round(sum(score_sums[k]) / len(score_sums[k]), 1) if score_sums[k] else None
        for k in day_keys
    ]

    users_map = _empty_day_map(now)
    stores_map = _empty_day_map(now)
    spark_rows = db.execute(
        text(
            """
            SELECT 'user' AS kind, created_at FROM users WHERE created_at >= :week_start
            UNION ALL
            SELECT 'store' AS kind, created_at FROM websites
              WHERE created_at >= :week_start AND archived_at IS NULL
            """
        ),
        {"week_start": week_start},
    ).all()
    for kind, created_at in spark_rows:
        key = _utc_day_key(created_at)
        if kind == "user" and key in users_map:
            users_map[key] += 1
        elif kind == "store" and key in stores_map:
            stores_map[key] += 1
    users_sparkline = [users_map[k] for k in day_keys]
    stores_sparkline = [stores_map[k] for k in day_keys]

    status_mix = [
        AdminStatusCount(status=name, count=count)
        for name, count in sorted(status_counts.items(), key=lambda x: (-x[1], x[0]))
    ]
    score_distribution = [
        AdminScoreBucket(label=label, count=count) for label, count in bucket_counts.items()
    ]

    completed_7d = len(completed_scores)
    missing_prefix = f"{SHOPIFY_MISSING_PREFIX}%"
    fail_rows = db.execute(
        select(AuditFinding.code, func.count(func.distinct(AuditFinding.audit_id)))
        .join(Audit, Audit.id == AuditFinding.audit_id)
        .where(
            Audit.created_at >= week_start,
            Audit.status == "completed",
            AuditFinding.code.like(missing_prefix),
        )
        .group_by(AuditFinding.code)
        .order_by(func.count(func.distinct(AuditFinding.audit_id)).desc())
        .limit(8)
    ).all()
    top_failing_points: list[AdminChecklistFailItem] = []
    for code, count in fail_rows:
        point_code = (
            code[len(SHOPIFY_MISSING_PREFIX) :]
            if isinstance(code, str) and code.startswith(SHOPIFY_MISSING_PREFIX)
            else str(code)
        )
        point = CHECKLIST_POINT_BY_CODE.get(point_code)
        label = point.label if point else point_code.replace("_", " ").title()
        pct = round((int(count) / int(completed_7d)) * 100, 1) if completed_7d else 0.0
        top_failing_points.append(
            AdminChecklistFailItem(
                code=point_code,
                label=label,
                count=int(count),
                pct=pct,
            )
        )

    running_rows = db.execute(
        select(Audit, User.email, Website.domain)
        .outerjoin(User, User.id == Audit.user_id)
        .outerjoin(Website, Website.id == Audit.website_id)
        .where(Audit.status.in_(["queued", "pending", "running"]))
        .order_by(Audit.created_at.desc())
        .limit(6)
    ).all()
    running_pipeline = [
        AdminRunningAuditItem(
            id=audit.id,
            domain=domain,
            user_email=email,
            status=audit.status,
            progress=int(audit.progress or 0),
            created_at=audit.created_at,
        )
        for audit, email, domain in running_rows
    ]

    failed_rows = db.execute(
        select(Audit, User.email, Website.domain)
        .outerjoin(User, User.id == Audit.user_id)
        .outerjoin(Website, Website.id == Audit.website_id)
        .where(Audit.status == "failed")
        .order_by(Audit.created_at.desc())
        .limit(8)
    ).all()
    recent_failed = [
        AdminFailedAuditItem(
            id=audit.id,
            domain=domain,
            user_email=email,
            status=audit.status,
            error_message=audit.error_message,
            created_at=audit.created_at,
        )
        for audit, email, domain in failed_rows
    ]

    signup_rows = list(
        db.scalars(select(User).order_by(User.created_at.desc()).limit(6)).all()
    )
    recent_signups = [
        AdminSignupItem(
            id=u.id,
            full_name=u.full_name,
            email=u.email,
            created_at=u.created_at,
        )
        for u in signup_rows
    ]

    health = _cached_overview_health(db_ok=True)

    return AdminOverviewResponse(
        users_total=users_total,
        users_active=users_active,
        websites_total=websites_total,
        audits_total=audits_total,
        audits_today=audits_today,
        audits_7d=audits_7d,
        audits_failed_7d=audits_failed_7d,
        audits_running=audits_running,
        avg_score_7d=avg_score,
        scans_by_day=scans_by_day,
        status_mix=status_mix,
        score_distribution=score_distribution,
        top_failing_points=top_failing_points,
        running_pipeline=running_pipeline,
        recent_failed=recent_failed,
        recent_signups=recent_signups,
        health=health,
        users_sparkline=users_sparkline,
        stores_sparkline=stores_sparkline,
        scans_sparkline=scans_sparkline,
        scores_sparkline=scores_sparkline,
    )


def _cached_overview_health(*, db_ok: bool = True) -> list[AdminHealthPill]:
    global _HEALTH_CACHE
    now = time.monotonic()
    if _HEALTH_CACHE is not None:
        cached_at, pills = _HEALTH_CACHE
        if now - cached_at < _HEALTH_TTL_SEC:
            return pills
    pills = _overview_health(db_ok=db_ok)
    _HEALTH_CACHE = (now, pills)
    return pills


def _overview_health(*, db_ok: bool = True) -> list[AdminHealthPill]:
    settings = get_settings()
    pills: list[AdminHealthPill] = [
        AdminHealthPill(name="DB", status="ok" if db_ok else "error")
    ]

    redis_status = "unknown"
    try:
        import redis as redis_lib

        client = redis_lib.from_url(
            settings.redis_url,
            socket_connect_timeout=0.25,
            socket_timeout=0.25,
        )
        redis_status = "ok" if client.ping() else "error"
        try:
            client.close()
        except Exception:  # noqa: BLE001
            pass
    except Exception:  # noqa: BLE001
        redis_status = "error"
    pills.append(AdminHealthPill(name="Redis", status=redis_status))

    if audit_runs_on_celery(settings):
        worker_status = "ok" if redis_status == "ok" else "error"
    else:
        worker_status = "inline"
    pills.append(AdminHealthPill(name="Worker", status=worker_status))

    return pills


def list_users(
    db: Session,
    *,
    q: str | None = None,
    role: str | None = None,
    status: str | None = None,
    sort: str = "joined_desc",
    limit: int = 50,
    offset: int = 0,
) -> AdminUserListResponse:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)

    website_counts = (
        select(Website.user_id.label("user_id"), func.count().label("c"))
        .where(Website.archived_at.is_(None))
        .group_by(Website.user_id)
        .subquery()
    )
    audit_agg = (
        select(
            Audit.user_id.label("user_id"),
            func.count().label("c"),
            func.max(Audit.created_at).label("last_at"),
        )
        .group_by(Audit.user_id)
        .subquery()
    )

    filters = []
    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        filters.append(
            (func.lower(User.email).like(like)) | (func.lower(User.full_name).like(like))
        )
    if role and role.strip().lower() in {"user", "admin"}:
        filters.append(func.lower(User.role) == role.strip().lower())
    if status and status.strip().lower() == "active":
        filters.append(User.is_active.is_(True))
    elif status and status.strip().lower() == "disabled":
        filters.append(User.is_active.is_(False))

    stores_col = func.coalesce(website_counts.c.c, 0)
    scans_col = func.coalesce(audit_agg.c.c, 0)
    last_col = audit_agg.c.last_at

    sort_key = (sort or "joined_desc").strip().lower()
    order_map = {
        "joined_desc": User.created_at.desc(),
        "joined_asc": User.created_at.asc(),
        "stores_desc": stores_col.desc(),
        "stores_asc": stores_col.asc(),
        "scans_desc": scans_col.desc(),
        "scans_asc": scans_col.asc(),
        "name_asc": func.lower(User.full_name).asc(),
    }
    order_by = order_map.get(sort_key, User.created_at.desc())

    total_col = func.count().over().label("total_count")
    statement = (
        select(
            User,
            stores_col,
            scans_col,
            last_col,
            total_col,
        )
        .outerjoin(website_counts, website_counts.c.user_id == User.id)
        .outerjoin(audit_agg, audit_agg.c.user_id == User.id)
        .where(*filters)
        .order_by(order_by, User.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(statement).all()
    total = int(rows[0][4]) if rows else 0
    if not rows and offset > 0:
        count_stmt = select(func.count()).select_from(User)
        if filters:
            count_stmt = count_stmt.where(*filters)
        total = int(db.scalar(count_stmt) or 0)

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
            last_audit_at=last_at,
        )
        for user, wc, ac, last_at, _total in rows
    ]

    week_ago = _utcnow() - timedelta(days=7)
    stats_row = db.execute(
        text(
            """
            SELECT
              COUNT(*) AS users_total,
              COUNT(*) FILTER (WHERE is_active IS TRUE) AS users_active,
              COUNT(*) FILTER (WHERE is_active IS FALSE) AS users_disabled,
              COUNT(*) FILTER (WHERE created_at >= :week_ago) AS users_new_7d
            FROM users
            """
        ),
        {"week_ago": week_ago},
    ).one()
    stats = AdminUserStats(
        users_total=int(stats_row.users_total or 0),
        users_active=int(stats_row.users_active or 0),
        users_disabled=int(stats_row.users_disabled or 0),
        users_new_7d=int(stats_row.users_new_7d or 0),
    )

    signup_rows = list(
        db.scalars(select(User).order_by(User.created_at.desc()).limit(6)).all()
    )
    recent_signups = [
        AdminSignupItem(
            id=u.id,
            full_name=u.full_name,
            email=u.email,
            created_at=u.created_at,
        )
        for u in signup_rows
    ]

    top_rows = db.execute(
        select(User, func.coalesce(audit_agg.c.c, 0).label("ac"))
        .outerjoin(audit_agg, audit_agg.c.user_id == User.id)
        .order_by(func.coalesce(audit_agg.c.c, 0).desc(), User.created_at.desc())
        .limit(5)
    ).all()
    top_scanners = [
        AdminTopScannerItem(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            audits_count=int(ac or 0),
        )
        for user, ac in top_rows
        if int(ac or 0) > 0
    ]

    return AdminUserListResponse(
        items=items,
        total=int(total),
        stats=stats,
        recent_signups=recent_signups,
        top_scanners=top_scanners,
    )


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
    _apply_user_active(
        db,
        actor=actor,
        user_id=user_id,
        is_active=is_active,
        note=note,
        commit=True,
    )
    return get_user_detail(db, user_id)


def _apply_user_active(
    db: Session,
    *,
    actor: User,
    user_id: UUID,
    is_active: bool,
    note: str | None = None,
    commit: bool = True,
) -> tuple[User, bool]:
    """Returns (user, changed)."""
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
    if previous == is_active:
        return user, False
    user.is_active = is_active
    db.add(user)
    if commit:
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
    return user, True


def bulk_set_users_active(
    db: Session,
    *,
    actor: User,
    user_ids: list[UUID],
    is_active: bool,
    note: str | None = None,
) -> AdminBulkSetActiveResponse:
    updated = 0
    skipped = 0
    errors: list[str] = []
    seen: set[UUID] = set()
    for user_id in user_ids[:100]:
        if user_id in seen:
            continue
        seen.add(user_id)
        try:
            _user, changed = _apply_user_active(
                db,
                actor=actor,
                user_id=user_id,
                is_active=is_active,
                note=note,
                commit=False,
            )
            if changed:
                updated += 1
            else:
                skipped += 1
        except HTTPException as exc:
            skipped += 1
            detail = exc.detail if isinstance(exc.detail, str) else str(exc.detail)
            errors.append(f"{user_id}: {detail}")

    if updated:
        db.commit()
        log_admin_action(
            db,
            actor_id=actor.id,
            action="user.bulk_disable" if not is_active else "user.bulk_enable",
            target_type="user",
            target_id=None,
            note=note,
            meta={
                "is_active": is_active,
                "requested": len(seen),
                "updated": updated,
                "skipped": skipped,
            },
        )
    return AdminBulkSetActiveResponse(updated=updated, skipped=skipped, errors=errors[:20])


def list_audits(
    db: Session,
    *,
    status_filter: str | None = None,
    q: str | None = None,
    range_key: str | None = None,
    sort: str = "newest",
    limit: int = 50,
    offset: int = 0,
) -> AdminAuditListResponse:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)
    now = _utcnow()

    filters = []
    if status_filter and status_filter.strip():
        filters.append(Audit.status == status_filter.strip().lower())

    range_norm = (range_key or "").strip().lower()
    if range_norm == "today":
        filters.append(Audit.created_at >= now - timedelta(days=1))
    elif range_norm == "7d":
        filters.append(Audit.created_at >= now - timedelta(days=7))
    elif range_norm == "30d":
        filters.append(Audit.created_at >= now - timedelta(days=30))

    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        filters.append(
            (func.lower(User.email).like(like))
            | (func.lower(Website.domain).like(like))
        )

    sort_key = (sort or "newest").strip().lower()
    if sort_key == "oldest":
        order_by = Audit.created_at.asc()
    elif sort_key == "score_desc":
        order_by = Audit.overall_score.desc().nullslast()
    elif sort_key == "score_asc":
        order_by = Audit.overall_score.asc().nullslast()
    else:
        order_by = Audit.created_at.desc()

    total_col = func.count().over().label("total_count")
    statement = (
        select(Audit, User.email, Website.domain, total_col)
        .outerjoin(User, User.id == Audit.user_id)
        .outerjoin(Website, Website.id == Audit.website_id)
        .where(*filters)
        .order_by(order_by, Audit.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(statement).all()
    total = int(rows[0][3]) if rows else 0
    if not rows and offset > 0:
        count_stmt = (
            select(func.count())
            .select_from(Audit)
            .outerjoin(User, User.id == Audit.user_id)
            .outerjoin(Website, Website.id == Audit.website_id)
        )
        if filters:
            count_stmt = count_stmt.where(*filters)
        total = int(db.scalar(count_stmt) or 0)

    items = [
        AdminAuditListItem(
            id=audit.id,
            status=audit.status,
            progress=audit.progress,
            overall_score=audit.overall_score,
            user_email=email,
            domain=domain,
            error_message=audit.error_message,
            created_at=audit.created_at,
            finished_at=audit.finished_at,
        )
        for audit, email, domain, _total in rows
    ]

    stats_row = db.execute(
        text(
            """
            SELECT
              COUNT(*) AS audits_total,
              COUNT(*) FILTER (WHERE status = 'completed') AS audits_completed,
              COUNT(*) FILTER (WHERE status = 'failed') AS audits_failed,
              COUNT(*) FILTER (
                WHERE status IN ('queued', 'pending', 'running')
              ) AS audits_running
            FROM audits
            """
        )
    ).one()
    stats = AdminAuditStats(
        audits_total=int(stats_row.audits_total or 0),
        audits_completed=int(stats_row.audits_completed or 0),
        audits_failed=int(stats_row.audits_failed or 0),
        audits_running=int(stats_row.audits_running or 0),
    )

    pipeline_rows = db.execute(
        select(Audit, User.email, Website.domain)
        .outerjoin(User, User.id == Audit.user_id)
        .outerjoin(Website, Website.id == Audit.website_id)
        .where(Audit.status.in_(["queued", "pending", "running"]))
        .order_by(Audit.created_at.desc())
        .limit(6)
    ).all()
    pipeline = [
        AdminAuditPipelineItem(
            id=audit.id,
            domain=domain,
            user_email=email,
            status=audit.status,
            progress=int(audit.progress or 0),
            created_at=audit.created_at,
        )
        for audit, email, domain in pipeline_rows
    ]

    return AdminAuditListResponse(
        items=items,
        total=int(total),
        stats=stats,
        pipeline=pipeline,
    )


def retry_audit_as_admin(
    db: Session,
    *,
    actor: User,
    audit_id: UUID,
) -> AdminAuditListItem:
    audit = db.get(Audit, audit_id)
    if audit is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audit not found")
    if audit.status not in {"failed", "cancelled"}:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only failed/cancelled audits can be retried (got {audit.status})",
        )

    new_audit = start_audit_for_website(db, audit.user_id, audit.website_id)
    log_admin_action(
        db,
        actor_id=actor.id,
        action="audit.retry",
        target_type="audit",
        target_id=str(audit.id),
        note=f"Retried as new audit {new_audit.id}",
        meta={
            "source_audit_id": str(audit.id),
            "new_audit_id": str(new_audit.id),
            "website_id": str(audit.website_id),
            "user_id": str(audit.user_id),
        },
    )

    domain = None
    email = None
    website = db.get(Website, new_audit.website_id)
    owner = db.get(User, new_audit.user_id)
    if website is not None:
        domain = website.domain
    if owner is not None:
        email = owner.email

    return AdminAuditListItem(
        id=new_audit.id,
        status=new_audit.status,
        progress=new_audit.progress,
        overall_score=new_audit.overall_score,
        user_email=email,
        domain=domain,
        error_message=new_audit.error_message,
        created_at=new_audit.created_at,
        finished_at=new_audit.finished_at,
    )


def list_logs(
    db: Session,
    *,
    q: str | None = None,
    action: str | None = None,
    range_key: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> AdminLogListResponse:
    limit = max(1, min(limit, 100))
    offset = max(0, offset)
    now = _utcnow()

    filters = []
    range_norm = (range_key or "").strip().lower()
    if range_norm == "today":
        filters.append(AdminActionLog.created_at >= now - timedelta(days=1))
    elif range_norm == "7d":
        filters.append(AdminActionLog.created_at >= now - timedelta(days=7))
    elif range_norm == "30d":
        filters.append(AdminActionLog.created_at >= now - timedelta(days=30))

    action_norm = (action or "").strip().lower()
    action_map = {
        "enable": "user.enable",
        "disable": "user.disable",
        "bulk": "user.bulk_",
        "retry": "audit.retry",
    }
    if action_norm in {"enable", "disable", "retry"}:
        filters.append(AdminActionLog.action == action_map[action_norm])
    elif action_norm == "bulk":
        filters.append(AdminActionLog.action.like("user.bulk_%"))

    if q and q.strip():
        like = f"%{q.strip().lower()}%"
        filters.append(
            (func.lower(User.email).like(like))
            | (func.lower(AdminActionLog.action).like(like))
            | (func.lower(func.coalesce(AdminActionLog.note, "")).like(like))
            | (func.lower(func.coalesce(AdminActionLog.target_id, "")).like(like))
        )

    total_col = func.count().over().label("total_count")
    statement = (
        select(AdminActionLog, User.email, total_col)
        .outerjoin(User, User.id == AdminActionLog.actor_id)
        .where(*filters)
        .order_by(AdminActionLog.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(statement).all()
    total = int(rows[0][2]) if rows else 0
    if not rows and offset > 0:
        count_stmt = (
            select(func.count())
            .select_from(AdminActionLog)
            .outerjoin(User, User.id == AdminActionLog.actor_id)
        )
        if filters:
            count_stmt = count_stmt.where(*filters)
        total = int(db.scalar(count_stmt) or 0)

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
        for log, email, _total in rows
    ]

    day_ago = now - timedelta(days=1)
    stats_row = db.execute(
        text(
            """
            SELECT
              COUNT(*) AS events_total,
              COUNT(*) FILTER (WHERE created_at >= :day_ago) AS events_today,
              COUNT(*) FILTER (WHERE action = 'user.disable') AS disables,
              COUNT(*) FILTER (WHERE action = 'user.enable') AS enables,
              COUNT(*) FILTER (WHERE action = 'audit.retry') AS retries
            FROM admin_action_logs
            """
        ),
        {"day_ago": day_ago},
    ).one()
    stats = AdminLogStats(
        events_total=int(stats_row.events_total or 0),
        events_today=int(stats_row.events_today or 0),
        disables=int(stats_row.disables or 0),
        enables=int(stats_row.enables or 0),
        retries=int(stats_row.retries or 0),
    )

    return AdminLogListResponse(items=items, total=int(total), stats=stats)


def get_system_status(db: Session) -> AdminSystemResponse:
    settings = get_settings()
    checked_at = _utcnow()
    recent_errors: list[AdminSystemErrorItem] = []

    database: dict = {"status": "ok", "error": None}
    try:
        check_database_connection()
    except Exception as exc:  # noqa: BLE001
        database = {"status": "error", "error": str(exc)}
        recent_errors.append(
            AdminSystemErrorItem(source="database", message=str(exc), at=checked_at)
        )

    redis_url_safe = settings.redis_url.split("@")[-1]
    redis: dict = {"status": "unknown", "url": redis_url_safe, "queue_depth": None}
    redis_client = None
    try:
        import redis as redis_lib

        redis_client = redis_lib.from_url(
            settings.redis_url,
            socket_connect_timeout=0.4,
            socket_timeout=0.4,
        )
        pong = redis_client.ping()
        queue_depth = None
        try:
            queue_depth = int(redis_client.llen("celery") or 0)
        except Exception:  # noqa: BLE001
            queue_depth = None
        redis = {
            "status": "ok" if pong else "error",
            "url": redis_url_safe,
            "queue_depth": queue_depth,
        }
        if not pong:
            recent_errors.append(
                AdminSystemErrorItem(
                    source="redis", message="Ping failed", at=checked_at
                )
            )
    except Exception as exc:  # noqa: BLE001
        redis = {
            "status": "error",
            "error": str(exc),
            "url": redis_url_safe,
            "queue_depth": None,
        }
        recent_errors.append(
            AdminSystemErrorItem(source="redis", message=str(exc), at=checked_at)
        )
    finally:
        if redis_client is not None:
            try:
                redis_client.close()
            except Exception:  # noqa: BLE001
                pass

    ollama_reachable: bool | None = None
    ollama_error: str | None = None
    if settings.ollama_enabled:
        try:
            import urllib.request

            req = urllib.request.Request(
                f"{settings.ollama_base_url.rstrip('/')}/api/tags",
                method="GET",
            )
            with urllib.request.urlopen(req, timeout=1.2) as resp:  # noqa: S310
                ollama_reachable = int(getattr(resp, "status", 200) or 200) < 400
        except Exception as exc:  # noqa: BLE001
            ollama_reachable = False
            ollama_error = str(exc)
            recent_errors.append(
                AdminSystemErrorItem(source="ollama", message=str(exc), at=checked_at)
            )

    ollama = {
        "enabled": bool(settings.ollama_enabled),
        "base_url": settings.ollama_base_url,
        "model": settings.ollama_model,
        "status": "enabled" if settings.ollama_enabled else "disabled",
        "reachable": ollama_reachable,
        "error": ollama_error,
    }

    uses_celery = audit_runs_on_celery(settings)
    worker_status = "inline"
    workers_online: int | None = None
    if uses_celery:
        worker_status = "unknown"
        if redis.get("status") == "ok":
            try:
                from workers.celery_app import celery_app

                ping = celery_app.control.ping(timeout=0.6)
                workers_online = len(ping or [])
                worker_status = "ok" if workers_online > 0 else "offline"
                if workers_online == 0:
                    recent_errors.append(
                        AdminSystemErrorItem(
                            source="worker",
                            message="No Celery workers responded to ping",
                            at=checked_at,
                        )
                    )
            except Exception as exc:  # noqa: BLE001
                worker_status = "error"
                recent_errors.append(
                    AdminSystemErrorItem(source="worker", message=str(exc), at=checked_at)
                )
        else:
            worker_status = "error"

    worker = {
        "mode": "celery" if uses_celery else "inline",
        "status": worker_status,
        "workers_online": workers_online,
        "queue_depth": redis.get("queue_depth"),
    }

    crawl = {
        "max_pages": settings.crawl_max_pages,
        "max_depth": settings.crawl_max_depth,
        "max_seconds": settings.crawl_max_seconds,
        "screenshots_enabled": settings.crawl_screenshots_enabled,
        "stub_mode": settings.crawl_stub_mode,
        "concurrency": settings.crawl_concurrency,
        "request_delay_seconds": settings.crawl_request_delay_seconds,
    }

    # Recent failed audit messages (ops signal, not secrets)
    try:
        fail_rows = db.execute(
            select(Audit.error_message, Audit.created_at, Website.domain)
            .outerjoin(Website, Website.id == Audit.website_id)
            .where(Audit.status == "failed", Audit.error_message.is_not(None))
            .order_by(Audit.created_at.desc())
            .limit(5)
        ).all()
        for msg, at, domain in fail_rows:
            text_msg = str(msg or "").strip()
            if not text_msg:
                continue
            if len(text_msg) > 160:
                text_msg = f"{text_msg[:160]}…"
            prefix = f"{domain}: " if domain else ""
            recent_errors.append(
                AdminSystemErrorItem(
                    source="audit",
                    message=f"{prefix}{text_msg}",
                    at=at,
                )
            )
    except Exception:  # noqa: BLE001
        pass

    health = [
        AdminSystemPill(name="DB", status=str(database.get("status") or "unknown")),
        AdminSystemPill(name="Redis", status=str(redis.get("status") or "unknown")),
        AdminSystemPill(name="Worker", status=str(worker.get("status") or "unknown")),
        AdminSystemPill(
            name="Ollama",
            status=(
                "ok"
                if ollama_reachable
                else ("disabled" if not settings.ollama_enabled else "error")
            ),
        ),
    ]

    return AdminSystemResponse(
        database=database,
        redis=redis,
        ollama=ollama,
        crawl=crawl,
        worker=worker,
        app_env=settings.app_env,
        app_version=_APP_VERSION,
        api_uptime_seconds=round(time.monotonic() - _API_STARTED_AT, 1),
        checked_at=checked_at,
        health=health,
        recent_errors=recent_errors[:8],
    )
