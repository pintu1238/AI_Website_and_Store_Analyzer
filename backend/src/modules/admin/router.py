from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from db.session import get_db
from modules.admin.schemas import (
    AdminAuditListItem,
    AdminAuditListResponse,
    AdminBulkSetActiveRequest,
    AdminBulkSetActiveResponse,
    AdminLogListResponse,
    AdminOverviewResponse,
    AdminSetActiveRequest,
    AdminSystemResponse,
    AdminUserDetailResponse,
    AdminUserListResponse,
)
from modules.admin import service as admin_service
from modules.auth.dependencies import require_admin
from modules.auth.models import User

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview", response_model=AdminOverviewResponse)
def admin_overview(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminOverviewResponse:
    return admin_service.get_overview(db)


@router.get("/users", response_model=AdminUserListResponse)
def admin_list_users(
    q: str | None = Query(default=None, max_length=120),
    role: str | None = Query(default=None, max_length=16),
    status: str | None = Query(default=None, max_length=16),
    sort: str = Query(default="joined_desc", max_length=32),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminUserListResponse:
    return admin_service.list_users(
        db,
        q=q,
        role=role,
        status=status,
        sort=sort,
        limit=limit,
        offset=offset,
    )


@router.post("/users/bulk-set-active", response_model=AdminBulkSetActiveResponse)
def admin_bulk_set_users_active(
    payload: AdminBulkSetActiveRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
) -> AdminBulkSetActiveResponse:
    return admin_service.bulk_set_users_active(
        db,
        actor=admin,
        user_ids=payload.user_ids,
        is_active=payload.is_active,
        note=payload.note,
    )


@router.get("/users/{user_id}", response_model=AdminUserDetailResponse)
def admin_get_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminUserDetailResponse:
    return admin_service.get_user_detail(db, user_id)


@router.post("/users/{user_id}/set-active", response_model=AdminUserDetailResponse)
def admin_set_user_active(
    user_id: UUID,
    payload: AdminSetActiveRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
) -> AdminUserDetailResponse:
    return admin_service.set_user_active(
        db,
        actor=admin,
        user_id=user_id,
        is_active=payload.is_active,
        note=payload.note,
    )


@router.get("/audits", response_model=AdminAuditListResponse)
def admin_list_audits(
    status: str | None = Query(default=None, max_length=32),
    q: str | None = Query(default=None, max_length=120),
    range_: str | None = Query(default=None, max_length=16, alias="range"),
    sort: str = Query(default="newest", max_length=32),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminAuditListResponse:
    return admin_service.list_audits(
        db,
        status_filter=status,
        q=q,
        range_key=range_,
        sort=sort,
        limit=limit,
        offset=offset,
    )


@router.post("/audits/{audit_id}/retry", response_model=AdminAuditListItem)
def admin_retry_audit(
    audit_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
) -> AdminAuditListItem:
    return admin_service.retry_audit_as_admin(db, actor=admin, audit_id=audit_id)


@router.get("/logs", response_model=AdminLogListResponse)
def admin_list_logs(
    q: str | None = Query(default=None, max_length=120),
    action: str | None = Query(default=None, max_length=32),
    range_: str | None = Query(default=None, max_length=16, alias="range"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminLogListResponse:
    return admin_service.list_logs(
        db,
        q=q,
        action=action,
        range_key=range_,
        limit=limit,
        offset=offset,
    )


@router.get("/system", response_model=AdminSystemResponse)
def admin_system(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminSystemResponse:
    return admin_service.get_system_status(db)
