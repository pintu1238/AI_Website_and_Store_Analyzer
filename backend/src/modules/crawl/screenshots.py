"""Playwright desktop screenshots (Day 16). Failures are non-fatal."""

from __future__ import annotations

from pathlib import Path
from uuid import UUID

from config.settings import get_settings
from modules.crawl.storage import storage_root
from utils.url_validation import UrlSecurityError, validate_public_url


def screenshot_key(audit_id: UUID, name: str = "home") -> str:
    return f"audits/{audit_id}/screenshots/{name}.png"


def capture_desktop_screenshot(
    audit_id: UUID, url: str, *, name: str = "home"
) -> tuple[str, bytes] | None:
    """
    Capture a desktop viewport screenshot.
    Returns (storage_key, png_bytes) on success, None on any failure.
    Bytes are required for multi-service deploys (API ≠ worker disk).
    """
    settings = get_settings()
    if not settings.crawl_screenshots_enabled:
        return None

    try:
        safe_url, _ = validate_public_url(url, resolve_dns=True)
    except UrlSecurityError:
        return None

    key = screenshot_key(audit_id, name)
    dest = storage_root() / key
    dest.parent.mkdir(parents=True, exist_ok=True)

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return None

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            try:
                page = browser.new_page(
                    viewport={
                        "width": settings.crawl_screenshot_width,
                        "height": settings.crawl_screenshot_height,
                    },
                    user_agent="AI-Website-Analyzer/0.1 (+local; screenshot)",
                )
                page.goto(
                    safe_url,
                    wait_until="domcontentloaded",
                    timeout=int(settings.url_request_timeout_seconds * 1000),
                )
                page.screenshot(path=str(dest), full_page=False, type="png")
            finally:
                browser.close()
    except Exception:  # noqa: BLE001 — screenshots must not fail the audit
        if dest.exists():
            dest.unlink(missing_ok=True)
        return None

    if not dest.is_file() or dest.stat().st_size <= 0:
        return None
    return key, dest.read_bytes()


def screenshot_exists(storage_key: str) -> bool:
    path: Path = storage_root() / storage_key
    return path.is_file() and path.stat().st_size > 0
