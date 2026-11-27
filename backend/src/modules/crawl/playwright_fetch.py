"""Playwright HTML rescue when httpx gets Shopify 429 on PDPs."""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from config.settings import get_settings
from constants.crawl import PAGE_STATUS_FAILED, PAGE_STATUS_FETCHED, PAGE_TYPE_PRODUCT
from modules.audits.models import AuditPage
from modules.crawl.page_types import classify_page_type
from modules.crawl.storage import write_page_html
from utils.url_validation import UrlSecurityError, validate_public_url

logger = logging.getLogger(__name__)

_TITLE_RE = re.compile(r"<title[^>]*>([^<]+)</title>", re.I)


@dataclass
class PlaywrightHtmlResult:
    status_code: int
    html: str
    title: str | None
    final_url: str


_BROWSER_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)


def fetch_html_via_playwright(url: str) -> PlaywrightHtmlResult | None:
    """Load one URL in Chromium; return rendered HTML. None on failure."""
    settings = get_settings()
    try:
        safe, _ = validate_public_url(url, resolve_dns=True)
    except UrlSecurityError:
        return None

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return None

    timeout_ms = max(5000, int(settings.crawl_behavioral_timeout_ms))
    width = int(settings.crawl_screenshot_width)
    height = int(settings.crawl_screenshot_height)

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            try:
                page = browser.new_page(
                    viewport={"width": width, "height": height},
                    user_agent=_BROWSER_UA,
                )
                response = page.goto(
                    safe,
                    wait_until="domcontentloaded",
                    timeout=timeout_ms,
                )
                settle = max(0, int(settings.crawl_behavioral_settle_ms))
                if settle:
                    page.wait_for_timeout(settle)
                status = int(response.status) if response else 0
                html = page.content()
                final = page.url or safe
                title_match = _TITLE_RE.search(html[:8000] if html else "")
                title = title_match.group(1).strip() if title_match else None
                if status >= 400 or not html or len(html) < 200:
                    return None
                return PlaywrightHtmlResult(
                    status_code=status,
                    html=html,
                    title=title,
                    final_url=final,
                )
            finally:
                browser.close()
    except Exception:  # noqa: BLE001
        logger.debug("playwright_fetch failed url=%s", url, exc_info=True)
        return None


def rescue_failed_product_pages(db: Session, audit_id: UUID, *, max_rescues: int = 1) -> int:
    """Promote failed PDP rows to fetched when Playwright can load the page (httpx 429 bypass)."""
    settings = get_settings()
    if not settings.crawl_playwright_rescue_enabled:
        return 0

    has_fetched_product = db.scalar(
        select(AuditPage.id)
        .where(
            AuditPage.audit_id == audit_id,
            AuditPage.status == PAGE_STATUS_FETCHED,
            AuditPage.page_type == PAGE_TYPE_PRODUCT,
        )
        .limit(1)
    )
    if has_fetched_product:
        return 0

    candidates = list(
        db.scalars(
            select(AuditPage)
            .where(
                AuditPage.audit_id == audit_id,
                AuditPage.status == PAGE_STATUS_FAILED,
            )
            .order_by(AuditPage.created_at.asc())
        ).all()
    )
    product_rows = [
        row
        for row in candidates
        if (
            getattr(row, "page_type", None) == PAGE_TYPE_PRODUCT
            or classify_page_type(row.normalized_url or row.url or "")
            == PAGE_TYPE_PRODUCT
        )
    ]
    if not product_rows:
        return 0

    excerpt_limit = int(settings.crawl_excerpt_max_chars)
    rescued = 0
    for row in product_rows:
        if rescued >= max(1, max_rescues):
            break
        url = (row.normalized_url or row.url or "").strip()
        if not url:
            continue
        result = fetch_html_via_playwright(url)
        if result is None:
            continue
        storage_key, content_hash = write_page_html(audit_id, url, result.html)
        row.status = PAGE_STATUS_FETCHED
        row.status_code = result.status_code
        row.url = result.final_url
        row.normalized_url = result.final_url
        row.page_type = PAGE_TYPE_PRODUCT
        row.title = result.title
        row.html_excerpt = result.html[:excerpt_limit]
        row.html_storage_key = storage_key
        row.content_hash = content_hash
        row.error_message = None
        row.fetched_at = datetime.now(timezone.utc)
        db.add(row)
        rescued += 1
        logger.info(
            "playwright_rescue ok audit=%s url=%s bytes=%s",
            audit_id,
            url,
            len(result.html),
        )

    if rescued:
        db.commit()
    return rescued