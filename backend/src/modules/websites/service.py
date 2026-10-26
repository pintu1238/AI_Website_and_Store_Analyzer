from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from modules.audits.models import Audit
from modules.auth.models import User
from modules.crawl.storage import cleanup_audit_storage
from modules.websites.models import Website
from modules.websites.schemas import WebsiteCreateRequest, WebsiteUpdateRequest
from utils.url_validation import normalize_public_url


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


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
        if existing.archived_at is None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This website is already in your account",
            )
        existing.archived_at = None
        existing.display_name = (
            payload.display_name.strip() if payload.display_name else existing.display_name
        )
        db.add(existing)
        db.commit()
        db.refresh(existing)
        return existing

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
        .where(Website.user_id == user_id, Website.archived_at.is_(None))
        .order_by(Website.created_at.desc())
    )
    items = list(db.scalars(statement).all())
    count = db.scalar(
        select(func.count())
        .select_from(Website)
        .where(Website.user_id == user_id, Website.archived_at.is_(None))
    )
    return items, int(count or 0)


def get_website_for_user(db: Session, user_id: UUID, website_id: UUID) -> Website:
    website = db.get(Website, website_id)
    if website is None or website.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Website not found")
    if website.archived_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Website not found")
    return website


def update_website(
    db: Session,
    user_id: UUID,
    website_id: UUID,
    payload: WebsiteUpdateRequest,
) -> Website:
    website = get_website_for_user(db, user_id, website_id)
    if payload.display_name is not None:
        website.display_name = payload.display_name.strip() or None
    db.add(website)
    db.commit()
    db.refresh(website)
    return website


def archive_website(db: Session, user_id: UUID, website_id: UUID) -> None:
    website = get_website_for_user(db, user_id, website_id)
    website.archived_at = _utcnow()
    db.add(website)
    db.commit()

    # Day 14: drop local HTML artifacts for this website's audits.
    audit_ids = db.scalars(select(Audit.id).where(Audit.website_id == website_id)).all()
    for audit_id in audit_ids:
        cleanup_audit_storage(audit_id)