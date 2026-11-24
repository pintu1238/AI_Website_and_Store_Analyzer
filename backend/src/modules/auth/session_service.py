from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from config.settings import get_settings
from modules.auth.models import User, UserSession
from utils.refresh_tokens import generate_refresh_token, hash_refresh_token
from utils.security import create_access_token


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _issue_tokens_for_session(user: User, refresh_token: str) -> tuple[str, str]:
    access_token = create_access_token(user_id=user.id, email=user.email)
    return access_token, refresh_token


def create_user_session(
    db: Session,
    *,
    user: User,
    user_agent: str | None,
    ip_address: str | None,
) -> tuple[str, str]:
    settings = get_settings()
    refresh_token = generate_refresh_token()
    token_hash = hash_refresh_token(refresh_token)
    expires_at = _utcnow() + timedelta(days=settings.refresh_token_expire_days)

    session = UserSession(
        user_id=user.id,
        refresh_token_hash=token_hash,
        user_agent=user_agent,
        ip_address=ip_address,
        expires_at=expires_at,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return _issue_tokens_for_session(user, refresh_token)


def get_active_session_by_refresh_token(
    db: Session,
    refresh_token: str,
) -> UserSession | None:
    token_hash = hash_refresh_token(refresh_token)
    statement = select(UserSession).where(
        UserSession.refresh_token_hash == token_hash,
    )
    session = db.scalar(statement)
    if session is None:
        return None
    if session.revoked_at is not None:
        return None
    if session.expires_at <= _utcnow():
        return None
    return session


def rotate_refresh_session(
    db: Session,
    *,
    current_session: UserSession,
    user: User,
    user_agent: str | None,
    ip_address: str | None,
) -> tuple[str, str]:
    settings = get_settings()
    current_session.revoked_at = _utcnow()
    current_session.last_used_at = _utcnow()

    refresh_token = generate_refresh_token()
    token_hash = hash_refresh_token(refresh_token)
    expires_at = _utcnow() + timedelta(days=settings.refresh_token_expire_days)

    new_session = UserSession(
        user_id=user.id,
        refresh_token_hash=token_hash,
        user_agent=user_agent,
        ip_address=ip_address,
        expires_at=expires_at,
    )
    db.add(current_session)
    db.add(new_session)
    db.commit()
    return _issue_tokens_for_session(user, refresh_token)


def revoke_refresh_session(db: Session, refresh_token: str) -> bool:
    session = get_active_session_by_refresh_token(db, refresh_token)
    if session is None:
        return False
    session.revoked_at = _utcnow()
    db.add(session)
    db.commit()
    return True


def revoke_all_user_sessions(db: Session, user_id: UUID) -> int:
    return revoke_other_user_sessions(db, user_id)


def revoke_other_user_sessions(
    db: Session,
    user_id: UUID,
    *,
    keep_refresh_token: str | None = None,
) -> int:
    """Revoke active refresh sessions for a user.

    When ``keep_refresh_token`` matches an active session owned by ``user_id``,
    that session stays. A missing or foreign token revokes every active session.
    """
    keep_session_id: UUID | None = None
    if keep_refresh_token:
        current = get_active_session_by_refresh_token(db, keep_refresh_token)
        if current is not None and current.user_id == user_id:
            keep_session_id = current.id

    statement = select(UserSession).where(
        UserSession.user_id == user_id,
        UserSession.revoked_at.is_(None),
    )
    sessions = list(db.scalars(statement).all())
    now = _utcnow()
    revoked = 0
    for session in sessions:
        if keep_session_id is not None and session.id == keep_session_id:
            continue
        session.revoked_at = now
        db.add(session)
        revoked += 1
    db.commit()
    return revoked
