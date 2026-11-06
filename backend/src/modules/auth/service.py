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
from utils.email import password_reset_email, send_email
from utils.security import hash_password, verify_password

logger = logging.getLogger(__name__)

RESET_TOKEN_TTL = timedelta(hours=1)
INVALID_RESET_DETAIL = "Invalid or expired reset token"


def get_user_by_email(db: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email.lower())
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

    Always safe to call for unknown or Google-only emails: those cases return
    without creating a token or sending mail. SMTP failures are logged and
    swallowed so the route can still answer with a generic 200.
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
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=INVALID_RESET_DETAIL,
        )

    user.password_hash = hash_password(new_password)
    if user.auth_provider == "google":
        user.auth_provider = "both"
    row.used_at = now
    db.commit()


def change_password(
    db: Session,
    user: User,
    *,
    current_password: str | None,
    new_password: str,
) -> None:
    """Set a new password for the signed-in user.

    Accounts that already have a password hash must send the current password.
    Google-only accounts (no hash) can set one without it, and move from
    ``google`` to ``both`` so email sign-in works afterward.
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
    db.commit()
    db.refresh(user)
