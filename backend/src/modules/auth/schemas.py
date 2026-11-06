from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, field_validator

from constants.password import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH
from utils.password_validation import PasswordValidationError, validate_password_strength


def _strong_password(value: str) -> str:
    try:
        validate_password_strength(value)
    except PasswordValidationError as exc:
        raise ValueError(str(exc)) from exc
    return value


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)

    @field_validator("password")
    @classmethod
    def password_strength(cls, value: str) -> str:
        return _strong_password(value)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(min_length=20, max_length=512)


class LogoutRequest(BaseModel):
    refresh_token: str = Field(min_length=20, max_length=512)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=1, max_length=512)
    new_password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)

    @field_validator("token")
    @classmethod
    def strip_token(cls, value: str) -> str:
        token = value.strip()
        if not token:
            raise ValueError("Token is required")
        return token

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, value: str) -> str:
        return _strong_password(value)


class ChangePasswordRequest(BaseModel):
    current_password: str | None = Field(default=None, max_length=PASSWORD_MAX_LENGTH)
    new_password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)
    refresh_token: str | None = Field(default=None, max_length=512)

    @field_validator("current_password")
    @classmethod
    def blank_current_to_none(cls, value: str | None) -> str | None:
        if value is None or value.strip() == "":
            return None
        return value

    @field_validator("refresh_token")
    @classmethod
    def blank_refresh_to_none(cls, value: str | None) -> str | None:
        if value is None or value.strip() == "":
            return None
        return value.strip()

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, value: str) -> str:
        return _strong_password(value)


class MessageResponse(BaseModel):
    message: str


class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    full_name: str
    role: str = "user"
    auth_provider: str = "password"
    is_active: bool
    is_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse