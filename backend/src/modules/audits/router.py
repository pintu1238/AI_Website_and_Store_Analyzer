from uuid import UUID

from fastapi import APIRouter, Depends, Query
from fastapi.responses import FileResponse, Response
from sqlalchemy.orm import Session

from constants.engine_docs import CATEGORY_HOW_SCORED
from constants.report import AUDIT_CATEGORY_LABELS
from db.session import get_db
from modules.audits.checklist import build_category_checklist
from modules.audits.schemas import (
    AuditCategoryReport,
    AuditFindingItem,
    AuditFindingListResponse,
    AuditListResponse,
    AuditPageDetail,
    AuditPageListItem,
    AuditPageListResponse,
    AuditResponse,
    ChecklistItem,
)
from modules.audits.service import (
    cancel_audit,
    get_audit_category_report,
    get_audit_for_user,
    get_audit_page,
    get_home_screenshot_bytes,
    get_home_screenshot_path,
    list_audit_findings,
    list_audit_pages,
    list_audits_for_user,
    retry_audit,
    start_audit_for_website,
)
from modules.ai.schemas import RecommendationsResponse
from modules.ai.service import get_recommendations_for_user
from modules.auth.dependencies import get_current_user
from modules.auth.models import User
from modules.engines.scoring import CATEGORY_WEIGHTS, FORMULA_VERSION

router = APIRouter(tags=["audits"])


def _admin_can_read(user: User) -> bool:
    return getattr(user, "role", "user") == "admin"


@router.post(
    "/websites/{website_id}/audits",
    response_model=AuditResponse,
    status_code=201,
)
def create_website_audit(
    website_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditResponse:
    audit = start_audit_for_website(db, current_user.id, website_id)
    return AuditResponse.model_validate(audit)


@router.get("/audits", response_model=AuditListResponse)
def list_audits(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int | None = Query(None, ge=1, le=200),
) -> AuditListResponse:
    items, total = list_audits_for_user(db, current_user.id, limit=limit)
    return AuditListResponse(
        items=[AuditResponse.model_validate(item) for item in items],
        total=total,
    )


@router.get("/audits/{audit_id}", response_model=AuditResponse)
def get_audit(
    audit_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditResponse:
    audit = get_audit_for_user(
        db,
        current_user.id,
        audit_id,
        allow_any_owner=_admin_can_read(current_user),
    )
    return AuditResponse.model_validate(audit)


@router.get("/audits/{audit_id}/findings", response_model=AuditFindingListResponse)
def get_audit_findings(
    audit_id: UUID,
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditFindingListResponse:
    items, total = list_audit_findings(
        db,
        current_user.id,
        audit_id,
        category=category,
        allow_any_owner=_admin_can_read(current_user),
    )
    return AuditFindingListResponse(
        items=[AuditFindingItem.model_validate(item) for item in items],
        total=total,
        category=category,
    )


@router.get(
    "/audits/{audit_id}/recommendations",
    response_model=RecommendationsResponse,
)
def get_audit_recommendations(
    audit_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> RecommendationsResponse:
    """Explain-only tips; never changes official checklist scores."""
    return get_recommendations_for_user(
        db,
        current_user.id,
        audit_id,
        allow_any_owner=_admin_can_read(current_user),
    )


@router.get(
    "/audits/{audit_id}/categories/{category}",
    response_model=AuditCategoryReport,
)
def get_audit_category(
    audit_id: UUID,
    category: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditCategoryReport:
    audit, items, total = get_audit_category_report(
        db,
        current_user.id,
        audit_id,
        category,
        allow_any_owner=_admin_can_read(current_user),
    )
    scores = audit.category_scores if isinstance(audit.category_scores, dict) else {}
    raw = scores.get(category)
    score = float(raw) if raw is not None else None
    checklist_rows = build_category_checklist(category, items)
    checklist = [ChecklistItem.model_validate(row) for row in checklist_rows]
    present_count = sum(1 for row in checklist if row.present)
    return AuditCategoryReport(
        audit_id=audit.id,
        category=category,
        label=AUDIT_CATEGORY_LABELS.get(category, category),
        score=score,
        weight=float(CATEGORY_WEIGHTS.get(category, 0.0)),
        formula_version=audit.formula_version or FORMULA_VERSION,
        how_scored=CATEGORY_HOW_SCORED.get(
            category,
            "Equal-weight Shopify checklist points: present = full marks, absent = 0.",
        ),
        findings=[AuditFindingItem.model_validate(item) for item in items],
        findings_total=total,
        checklist=checklist,
        checklist_present=present_count,
        checklist_total=len(checklist),
    )


@router.get("/audits/{audit_id}/pages", response_model=AuditPageListResponse)
def get_audit_pages(
    audit_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditPageListResponse:
    items, total = list_audit_pages(
        db,
        current_user.id,
        audit_id,
        allow_any_owner=_admin_can_read(current_user),
    )
    return AuditPageListResponse(
        items=[AuditPageListItem.model_validate(item) for item in items],
        total=total,
    )


@router.get("/audits/{audit_id}/pages/{page_id}", response_model=AuditPageDetail)
def get_audit_page_detail(
    audit_id: UUID,
    page_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditPageDetail:
    page = get_audit_page(
        db,
        current_user.id,
        audit_id,
        page_id,
        allow_any_owner=_admin_can_read(current_user),
    )
    return AuditPageDetail.model_validate(page)


@router.get("/audits/{audit_id}/home-screenshot", response_model=None)
def get_audit_home_screenshot(
    audit_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FileResponse | Response:
    # Prefer disk FileResponse; fall back to DB bytes so API still works
    # when the worker wrote bytes but the file isn't on this host.
    path = get_home_screenshot_path(
        db,
        current_user.id,
        audit_id,
        allow_any_owner=_admin_can_read(current_user),
    )
    if path is not None:
        return FileResponse(
            path,
            media_type="image/png",
            headers={"Content-Disposition": 'inline; filename="home-screenshot.png"'},
        )
    try:
        data = get_home_screenshot_bytes(
            db,
            current_user.id,
            audit_id,
            allow_any_owner=_admin_can_read(current_user),
        )
    except Exception:
        return Response(status_code=204)
    if not data:
        return Response(status_code=204)
    return Response(
        content=data,
        media_type="image/png",
        headers={"Content-Disposition": 'inline; filename="home-screenshot.png"'},
    )


@router.post("/audits/{audit_id}/retry", response_model=AuditResponse, status_code=201)
def retry_audit_endpoint(
    audit_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditResponse:
    audit = retry_audit(db, current_user.id, audit_id)
    return AuditResponse.model_validate(audit)


@router.post("/audits/{audit_id}/cancel", response_model=AuditResponse)
def cancel_audit_endpoint(
    audit_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AuditResponse:
    audit = cancel_audit(db, current_user.id, audit_id)
    return AuditResponse.model_validate(audit)
