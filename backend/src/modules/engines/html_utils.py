"""Shared HTML helpers for engines."""

from __future__ import annotations

from bs4 import BeautifulSoup

from modules.audits.models import AuditPage
from modules.crawl.storage import read_page_html


def page_html(page: AuditPage) -> str:
    if page.html_storage_key:
        stored = read_page_html(page.html_storage_key)
        if stored:
            return stored
    return page.html_excerpt or ""


def parse_soup(html: str) -> BeautifulSoup:
    return BeautifulSoup(html, "html.parser")
