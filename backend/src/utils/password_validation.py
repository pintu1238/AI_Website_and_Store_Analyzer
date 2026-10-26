import re

from constants.password import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH


class PasswordValidationError(ValueError):
    pass


def validate_password_strength(password: str) -> None:
    if len(password) < PASSWORD_MIN_LENGTH:
        raise PasswordValidationError(
            f"Password must be at least {PASSWORD_MIN_LENGTH} characters",
        )
    if len(password) > PASSWORD_MAX_LENGTH:
        raise PasswordValidationError(
            f"Password must be at most {PASSWORD_MAX_LENGTH} characters",
        )
    if not re.search(r"[A-Za-z]", password):
        raise PasswordValidationError("Password must contain at least one letter")
    if not re.search(r"\d", password):
        raise PasswordValidationError("Password must contain at least one number")