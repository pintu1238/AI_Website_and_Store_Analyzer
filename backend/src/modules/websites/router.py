from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from db.session import get_db
from modules.auth.dependencies import get_current_user
from modules.auth.models import User
from modules.websites.schemas import (
    WebsiteCreateRequest,
    WebsiteListResponse,
    WebsiteResponse,
    WebsiteUpdateRequest,
)
from modules.websites.service import (
    archive_website,
    create_website,
    get_website_for_user,
    list_websites,
    update_website,
)

router = APIRouter(prefix="/websites", tags=["websites"])


@router.post("", response_model=WebsiteResponse, status_code=201)
def add_website(
    payload: WebsiteCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = create_website(db, current_user, payload)
    return WebsiteResponse.model_validate(website)


@router.get("", response_model=WebsiteListResponse)
def get_websites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteListResponse:
    items, total = list_websites(db, current_user.id)
    return WebsiteListResponse(
        items=[WebsiteResponse.model_validate(item) for item in items],
        total=total,
    )


@router.get("/{website_id}", response_model=WebsiteResponse)
def get_website(
    website_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = get_website_for_user(db, current_user.id, website_id)
    return WebsiteResponse.model_validate(website)


@router.patch("/{website_id}", response_model=WebsiteResponse)
def patch_website(
    website_id: UUID,
    payload: WebsiteUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = update_website(db, current_user.id, website_id, payload)
    return WebsiteResponse.model_validate(website)


@router.delete("/{website_id}", status_code=204)
def delete_website(
    website_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    archive_website(db, current_user.id, website_id)
    return Response(status_code=204)