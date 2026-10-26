from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from modules.auth.models import User
from modules.websites.models import Website
from modules.websites.schemas import WebsiteCreateRequest
from utils.url_validation import normalize_public_url


def _prepare_url(raw_url: str) -> tuple[str, str]:
    candidate = raw_url.strip()
    if "://" not in candidate:
        candidate = f"https://{candidate}"
    return normalize_public_url(candidate)


def create_website(db: Session, user: User, payload: WebsiteCreateRequest) -> Website:
    normalized_url, domain = _prepare_url(payload.url)

    existing = db.scalar(
        select(Website).where(
            Website.user_id == user.id,
            Website.normalized_url == normalized_url,
        )
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This website is already in your account",
        )

    website = Website(
        user_id=user.id,
        url=normalized_url,
        normalized_url=normalized_url,
        domain=domain,
        display_name=payload.display_name.strip() if payload.display_name else None,
    )
    db.add(website)
    db.commit()
    db.refresh(website)
    return website


def list_websites(db: Session, user_id: UUID) -> tuple[list[Website], int]:
    statement = (
        select(Website)
        .where(Website.user_id == user_id)
        .order_by(Website.created_at.desc())
    )
    items = list(db.scalars(statement).all())
    count = db.scalar(select(func.count()).select_from(Website).where(Website.user_id == user_id))
    return items, int(count or 0)


def get_website_for_user(db: Session, user_id: UUID, website_id: UUID) -> Website:
    website = db.get(Website, website_id)
    if website is None or website.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Website not found")
    return website