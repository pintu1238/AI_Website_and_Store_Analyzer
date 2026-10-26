"""Shared HTML helpers for engines."""

from __future__ import annotations

from bs4 import BeautifulSoup

from modules.audits.models import AuditPage
from modules.crawl.storage import read_page_html


def page_html(page: AuditPage) -> str:
    """Prefer on-disk full HTML, then in-memory body, then DB excerpt."""
    storage_key = getattr(page, "html_storage_key", None)
    if storage_key:
        stored = read_page_html(storage_key)
        if stored:
            return stored
    # In-memory / QA stubs may carry full body without a storage key.
    body = getattr(page, "html_body", None)
    if isinstance(body, str) and body.strip():
        return body
    return getattr(page, "html_excerpt", None) or ""


def parse_soup(html: str) -> BeautifulSoup:
    return BeautifulSoup(html, "html.parser")
