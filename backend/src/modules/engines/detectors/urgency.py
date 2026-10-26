"""Day 4 — Urgency checklist detectors."""

from __future__ import annotations

import re

from modules.audits.models import Audit, AuditPage
from modules.engines.detectors.common import (
    html_attrs_blob,
    home_pages,
    join_html,
    product_pages,
    search_any,
    soup_and_text,
)

_COUNTDOWN = re.compile(
    r"countdown|count-down|data-countdown|timer|"
    r"ends?\s+in|sale\s+ends|offer\s+ends|"
    r"\bdays?\b.*\bhours?\b.*\bmins?\b|\bhours?\b.*\bminutes?\b.*\bseconds?\b",
    re.I,
)
_ANNOUNCE = re.compile(
    r"announcement|promo-bar|utility-bar|top-bar|site-header__announcement",
    re.I,
)
_LIMITED_OFFER = re.compile(
    r"limited[- ]time|flash\s+sale|sale\s+section|deal\s+of\s+the|"
    r"shop\s+now|shop\s+sale|offer\s+ends",
    re.I,
)
_PRODUCT_CARD = re.compile(
    r"/products/|product-card|grid-product|card--product|product-item",
    re.I,
)
_LOW_STOCK = re.compile(
    r"only\s+\d+\s+left|low\s+stock|selling\s+fast|almost\s+gone|"
    r"limited\s+stock|hurry[,!]?\s+only|few\s+left|stock\s+running\s+low",
    re.I,
)
_QTY_DISCOUNT = re.compile(
    r"buy\s*1\b|buy\s*2\b|buy\s*3\b|buy\s+more\s+save|"
    r"quantity\s+break|volume\s+discount|bundle\s+deal|"
    r"package\s+deal|tier(?:ed)?\s+pric",
    re.I,
)
_STICKY_ATC = re.compile(
    r"sticky[-_]?(?:atc|cart|bar|buy|footer)|"
    r"fixed[-_]?(?:atc|cart|buy)|"
    r"add-?to-?cart[^\"']*(?:sticky|fixed)|"
    r"(?:sticky|fixed)[^\"']*add-?to-?cart|"
    r"product-form__sticky|sticky-product",
    re.I,
)
_ATC_LABEL = re.compile(r"add\s+to\s+cart|buy\s+it\s+now|add\s+to\s+bag", re.I)


def detect_announcement_countdown(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(home_pages(pages) or pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    has_countdown = search_any(_COUNTDOWN, text, attrs)
    has_bar = search_any(_ANNOUNCE, text, attrs) or bool(
        soup.select_one(
            "[class*='announcement'],[id*='announcement'],"
            "[class*='promo-bar'],[class*='countdown']"
        )
    )
    return bool(has_countdown and (has_bar or search_any(_COUNTDOWN, attrs)))


def detect_limited_time_offer(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(home_pages(pages) or pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_LIMITED_OFFER, text, attrs):
        return False
    product_hits = len(_PRODUCT_CARD.findall(html)) + len(
        soup.select("[class*='product-card'],[class*='product-item'],[href*='/products/']")
    )
    has_shop = bool(re.search(r"shop\s+now|shop\s+sale", text, re.I))
    has_timer = search_any(_COUNTDOWN, text, attrs)
    return product_hits >= 2 and (has_shop or has_timer)


def detect_low_stock(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    _soup, text = soup_and_text(html)
    return bool(_LOW_STOCK.search(text))


def detect_qty_discount(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_QTY_DISCOUNT, text, attrs):
        return True
    # Explicit Buy 1 / Buy 2 / Buy 3 package UI
    buy_tiers = len(re.findall(r"\bbuy\s*[123]\b", text, re.I))
    return buy_tiers >= 2


def detect_sticky_atc(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_STICKY_ATC, attrs, html):
        return True
    # Inline style sticky/fixed near an ATC control (not site chrome alone).
    for tag in soup.find_all(True):
        style = str(tag.get("style") or "").lower()
        class_id = " ".join(
            [
                " ".join(tag.get("class") or []),
                str(tag.get("id") or ""),
            ]
        ).lower()
        label = tag.get_text(" ", strip=True).lower()
        stickyish = (
            "position:sticky" in style.replace(" ", "")
            or "position:fixed" in style.replace(" ", "")
            or "sticky" in class_id
        )
        if stickyish and (_ATC_LABEL.search(label) or "add-to-cart" in class_id):
            return True
    return False


URGENCY_DETECTORS = {
    "announcement_countdown": detect_announcement_countdown,
    "limited_time_offer": detect_limited_time_offer,
    "low_stock": detect_low_stock,
    "qty_discount": detect_qty_discount,
    "sticky_atc": detect_sticky_atc,
}
