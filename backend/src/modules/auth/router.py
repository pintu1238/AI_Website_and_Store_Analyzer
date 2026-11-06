from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from db.session import get_db
from middlewares.login_rate_limit import _client_key, record_login_attempt
from modules.auth.dependencies import get_current_user
from modules.auth.forgot_rate_limit import (
    is_forgot_password_rate_limited,
    record_forgot_password_attempt,
)
from modules.auth.models import User
from modules.auth.schemas import (
    AuthResponse,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    LogoutRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    UserResponse,
)
from modules.auth.service import (
    authenticate_user,
    change_password as apply_password_change,
    get_user_by_id,
    register_user,
    request_password_reset,
    reset_password as apply_password_reset,
)
from modules.auth.session_service import (
    create_user_session,
    get_active_session_by_refresh_token,
    revoke_refresh_session,
    rotate_refresh_session,
)

FORGOT_PASSWORD_MESSAGE = (
    "If an account exists for that email, reset instructions have been sent."
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _request_meta(request: Request) -> tuple[str | None, str | None]:
    user_agent = request.headers.get("user-agent")
    ip_address = _client_key(request)
    return user_agent, ip_address


def _auth_response(
    db: Session,
    user: User,
    request: Request,
) -> AuthResponse:
    user_agent, ip_address = _request_meta(request)
    access_token, refresh_token = create_user_session(
        db,
        user=user,
        user_agent=user_agent,
        ip_address=ip_address,
    )
    return AuthResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/register", response_model=AuthResponse, status_code=201)
def register(
    payload: RegisterRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AuthResponse:
    user = register_user(db, payload)
    return _auth_response(db, user, request)


@router.post("/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AuthResponse:
    client_key = _client_key(request)
    try:
        user = authenticate_user(db, payload)
    except HTTPException as exc:
        if exc.status_code == status.HTTP_401_UNAUTHORIZED:
            record_login_attempt(client_key, success=False)
        raise

    record_login_attempt(client_key, success=True)
    return _auth_response(db, user, request)


@router.post("/refresh", response_model=AuthResponse)
def refresh(
    payload: RefreshRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AuthResponse:
    session = get_active_session_by_refresh_token(db, payload.refresh_token)
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

    user = get_user_by_id(db, session.user_id)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    user_agent, ip_address = _request_meta(request)
    access_token, new_refresh_token = rotate_refresh_session(
        db,
        current_session=session,
        user=user,
        user_agent=user_agent,
        ip_address=ip_address,
    )
    return AuthResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/logout", status_code=204)
def logout(payload: LogoutRequest, db: Session = Depends(get_db)) -> None:
    revoked = revoke_refresh_session(db, payload.refresh_token)
    if not revoked:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Refresh token not found or already revoked",
        )


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse.model_validate(current_user)


@router.post("/change-password", response_model=MessageResponse)
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    apply_password_change(
        db,
        current_user,
        current_password=payload.current_password,
        new_password=payload.new_password,
    )
    return MessageResponse(message="Password updated")


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(
    payload: ForgotPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> MessageResponse:
    client_key = _client_key(request)
    if is_forgot_password_rate_limited(client_key):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many password reset requests. Try again later.",
        )
    record_forgot_password_attempt(client_key)
    request_password_reset(db, payload.email)
    return MessageResponse(message=FORGOT_PASSWORD_MESSAGE)


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    apply_password_reset(db, payload.token, payload.new_password)
    return MessageResponse(message="Password updated")
