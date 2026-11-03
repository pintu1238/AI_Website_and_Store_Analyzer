from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from db.session import get_db
from modules.admin.schemas import (
    AdminAuditListResponse,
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
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminUserListResponse:
    return admin_service.list_users(db, q=q, limit=limit, offset=offset)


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
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminAuditListResponse:
    return admin_service.list_audits(
        db, status_filter=status, limit=limit, offset=offset
    )


@router.get("/logs", response_model=AdminLogListResponse)
def admin_list_logs(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminLogListResponse:
    return admin_service.list_logs(db, limit=limit, offset=offset)


@router.get("/system", response_model=AdminSystemResponse)
def admin_system(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> AdminSystemResponse:
    return admin_service.get_system_status(db)
