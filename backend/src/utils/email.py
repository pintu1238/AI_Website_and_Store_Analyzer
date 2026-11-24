"""Transactional email via SMTP (Gmail SSL on port 465 by default)."""

from __future__ import annotations

import smtplib
import ssl
from email.message import EmailMessage
from html import escape

from config.settings import Settings, get_settings

SMTP_TIMEOUT_SECONDS = 30
PRODUCT_NAME = "AI Website Analyzer"


class SmtpNotConfiguredError(RuntimeError):
    """Raised when host, user, password, or From address is missing."""


def _require_smtp_settings() -> Settings:
    settings = get_settings()
    missing = [
        name
        for name, value in (
            ("smtp_host", settings.smtp_host),
            ("smtp_user", settings.smtp_user),
            ("smtp_pass", settings.smtp_pass),
            ("smtp_from", settings.smtp_from),
        )
        if value is None or not str(value).strip()
    ]
    if missing:
        raise SmtpNotConfiguredError(
            "SMTP is not configured; missing " + ", ".join(missing),
        )
    return settings


def _build_message(
    *,
    from_header: str,
    to: str,
    subject: str,
    html_body: str,
    text_body: str | None,
) -> EmailMessage:
    message = EmailMessage()
    message["From"] = from_header
    message["To"] = to
    message["Subject"] = subject
    if text_body is None:
        message.set_content(html_body, subtype="html")
        return message
    message.set_content(text_body)
    message.add_alternative(html_body, subtype="html")
    return message


def send_email(
    to: str,
    subject: str,
    html_body: str,
    text_body: str | None = None,
) -> None:
    """Send one message. Uses implicit SSL when smtp_secure is true (port 465)."""
    settings = _require_smtp_settings()
    host = str(settings.smtp_host).strip()
    user = str(settings.smtp_user).strip()
    password = str(settings.smtp_pass)
    sender = str(settings.smtp_from).strip()
    message = _build_message(
        from_header=sender,
        to=to,
        subject=subject,
        html_body=html_body,
        text_body=text_body,
    )
    context = ssl.create_default_context()
    if settings.smtp_secure:
        with smtplib.SMTP_SSL(
            host,
            settings.smtp_port,
            timeout=SMTP_TIMEOUT_SECONDS,
            context=context,
        ) as client:
            client.login(user, password)
            client.send_message(message)
        return
    with smtplib.SMTP(host, settings.smtp_port, timeout=SMTP_TIMEOUT_SECONDS) as client:
        client.ehlo()
        client.starttls(context=context)
        client.ehlo()
        client.login(user, password)
        client.send_message(message)


def password_reset_email(reset_url: str) -> tuple[str, str, str]:
    """Return (subject, html, text) for a password-reset link (1 hour in Day 4)."""
    subject = f"Reset your {PRODUCT_NAME} password"
    safe_url = escape(reset_url, quote=True)
    text = (
        f"We received a request to reset your {PRODUCT_NAME} password.\n\n"
        "Open this link to choose a new password (it expires in 1 hour):\n"
        f"{reset_url}\n\n"
        "If you did not request a reset, you can ignore this email.\n"
    )
    html = (
        "<!DOCTYPE html><html><body>"
        f"<p>We received a request to reset your {escape(PRODUCT_NAME)} password.</p>"
        f'<p><a href="{safe_url}">Reset your password</a></p>'
        "<p>This link expires in 1 hour. If you did not request a reset, "
        "you can ignore this email.</p>"
        "</body></html>"
    )
    return subject, html, text


def password_changed_notice() -> tuple[str, str, str]:
    """Return (subject, html, text) after a password change."""
    subject = f"Your {PRODUCT_NAME} password was changed"
    text = (
        f"Your {PRODUCT_NAME} password was just changed.\n\n"
        "If you made this change, no further action is needed.\n"
        "If you did not, reset your password and contact support.\n"
    )
    html = (
        "<!DOCTYPE html><html><body>"
        f"<p>Your {escape(PRODUCT_NAME)} password was just changed.</p>"
        "<p>If you made this change, no further action is needed.</p>"
        "<p>If you did not, reset your password and contact support.</p>"
        "</body></html>"
    )
    return subject, html, text
