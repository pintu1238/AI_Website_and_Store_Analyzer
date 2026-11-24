import hashlib
import logging
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from config.settings import get_settings
from modules.auth.models import PasswordResetToken, User
from modules.auth.schemas import LoginRequest, RegisterRequest
from modules.auth.session_service import (
    revoke_all_user_sessions,
    revoke_other_user_sessions,
)
from utils.email import password_reset_email, send_email
from utils.security import hash_password, verify_password

logger = logging.getLogger(__name__)

RESET_TOKEN_TTL = timedelta(hours=1)
INVALID_RESET_DETAIL = "Invalid or expired reset token"


def get_user_by_email(db: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email.lower())
    return db.scalar(statement)


def get_user_by_google_id(db: Session, google_id: str) -> User | None:
    statement = select(User).where(User.google_id == google_id)
    return db.scalar(statement)


def get_user_by_id(db: Session, user_id: UUID) -> User | None:
    return db.get(User, user_id)


def register_user(db: Session, payload: RegisterRequest) -> User:
    existing = get_user_by_email(db, payload.email)
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    user = User(
        email=payload.email.lower(),
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        role="user",
        is_active=True,
        is_verified=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, payload: LoginRequest) -> User:
    user = get_user_by_email(db, payload.email)
    if (
        user is None
        or user.password_hash is None
        or not verify_password(payload.password, user.password_hash)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )
    return user


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _hash_reset_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _can_request_password_reset(user: User) -> bool:
    if not user.is_active:
        return False
    if user.password_hash is not None:
        return True
    return user.auth_provider in {"password", "both"}


def _deliver_password_reset_email(email: str, raw_token: str) -> None:
    origin = get_settings().frontend_origin.rstrip("/")
    reset_url = f"{origin}/reset-password?token={raw_token}"
    subject, html_body, text_body = password_reset_email(reset_url)
    try:
        send_email(email, subject, html_body, text_body)
    except Exception:
        logger.exception("password reset email failed for %s", email)


def request_password_reset(db: Session, email: str) -> None:
    """Create a one-hour reset token when the account can set a password.

    Unknown emails, Google-only accounts, and inactive accounts return without
    creating a token or sending mail. SMTP failures are logged and swallowed
    so the route can still answer with a generic 200.
    """
    user = get_user_by_email(db, email)
    if user is None or not _can_request_password_reset(user):
        return

    now = _utcnow()
    db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )
    raw_token = secrets.token_urlsafe(32)
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=_hash_reset_token(raw_token),
            expires_at=now + RESET_TOKEN_TTL,
        )
    )
    db.commit()
    _deliver_password_reset_email(user.email, raw_token)


def reset_password(db: Session, raw_token: str, new_password: str) -> None:
    token_hash = _hash_reset_token(raw_token)
    row = db.scalar(
        select(PasswordResetToken).where(PasswordResetToken.token_hash == token_hash)
    )
    now = _utcnow()
    if (
        row is None
        or row.used_at is not None
        or _as_utc(row.expires_at) <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=INVALID_RESET_DETAIL,
        )

    user = get_user_by_id(db, row.user_id)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=INVALID_RESET_DETAIL,
        )

    user.password_hash = hash_password(new_password)
    if user.auth_provider == "google":
        user.auth_provider = "both"
    row.used_at = now
    user_id = user.id
    db.commit()
    revoke_all_user_sessions(db, user_id)


def change_password(
    db: Session,
    user: User,
    *,
    current_password: str | None,
    new_password: str,
    keep_refresh_token: str | None = None,
) -> None:
    """Set a new password for the signed-in user.

    Accounts that already have a password hash must send the current password.
    Google-only accounts (no hash) can set one without it, and move from
    ``google`` to ``both`` so email sign-in works afterward.

    After the new hash is stored, every other refresh session is revoked.
    ``keep_refresh_token`` keeps the caller's current session when it belongs
    to this user. A missing token revokes all of them.
    """
    if user.password_hash is not None:
        if not current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is required",
            )
        if not verify_password(current_password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )

    user.password_hash = hash_password(new_password)
    if user.auth_provider == "google":
        user.auth_provider = "both"
    user_id = user.id
    db.commit()
    db.refresh(user)
    revoke_other_user_sessions(
        db,
        user_id,
        keep_refresh_token=keep_refresh_token,
    )


_AVATAR_MAX_LENGTH = 512
_NAME_MAX_LENGTH = 120
_GOOGLE_ID_MAX_LENGTH = 255


def _reject_inactive(user: User) -> None:
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )


def _google_display_name(full_name: str | None, email: str) -> str:
    candidate = (full_name or "").strip()
    if len(candidate) < 2:
        local = email.split("@", 1)[0].strip() or "user"
        candidate = local if len(local) >= 2 else f"{local} user"
    return candidate[:_NAME_MAX_LENGTH]


def _google_avatar(avatar_url: str | None) -> str | None:
    if not avatar_url:
        return None
    cleaned = avatar_url.strip()
    if not cleaned or len(cleaned) > _AVATAR_MAX_LENGTH:
        return None
    return cleaned


def upsert_google_user(
    db: Session,
    *,
    google_id: str,
    email: str,
    full_name: str | None,
    avatar_url: str | None,
    email_verified: bool | None,
) -> User:
    """Find or create the user behind a Google profile.

    Lookup is by ``google_id`` first, then email. An email account that already
    has a password becomes ``auth_provider=both``. A brand-new account is
    ``google`` with no password hash. ``email_verified`` is enforced only when
    Google actually sent the flag.
    """
    if email_verified is False:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google email is not verified",
        )

    google_sub = google_id.strip()
    if not google_sub or len(google_sub) > _GOOGLE_ID_MAX_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account did not provide an id",
        )

    email_norm = email.strip().lower()
    if "@" not in email_norm or len(email_norm) > 255:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account did not provide an email",
        )

    existing_google = get_user_by_google_id(db, google_sub)
    if existing_google is not None:
        _reject_inactive(existing_google)
        return existing_google

    existing = get_user_by_email(db, email_norm)
    if existing is not None:
        _reject_inactive(existing)
        if existing.google_id and existing.google_id != google_sub:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This email is already linked to another Google account",
            )
        existing.google_id = google_sub
        if existing.password_hash is not None or existing.auth_provider in {
            "password",
            "both",
        }:
            existing.auth_provider = "both"
        avatar = _google_avatar(avatar_url)
        if avatar and not existing.avatar_url:
            existing.avatar_url = avatar
        if email_verified is True:
            existing.is_verified = True
        db.commit()
        db.refresh(existing)
        return existing

    user = User(
        email=email_norm,
        full_name=_google_display_name(full_name, email_norm),
        password_hash=None,
        google_id=google_sub,
        auth_provider="google",
        avatar_url=_google_avatar(avatar_url),
        role="user",
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
