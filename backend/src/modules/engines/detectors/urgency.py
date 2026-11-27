"""Day 4 — Urgency checklist detectors (Layer 1 pattern pack)."""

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

# Countdown timers — themes, apps, and common copy
_COUNTDOWN = re.compile(
    r"countdown|count[-_ ]?down|data-countdown|data-timer|sale[-_ ]?timer|"
    r"offer[-_ ]?timer|flash[-_ ]?timer|urgency[-_ ]?timer|"
    r"hurrify|foxkit[-_ ]?countdown|vital[-_ ]?countdown|"
    r"reco[-_ ]?countdown|rapid[-_ ]?countdown|hextom[-_ ]?countdown|"
    r"timer[-_ ]?(?:bar|banner|widget|app)|"
    r"ends?\s+in|sale\s+ends|offer\s+ends|deal\s+ends|"
    r"expires?\s+in|ending\s+soon|time\s+left|"
    r"\bdays?\b.*\bhours?\b.*\b(?:mins?|minutes?)\b|"
    r"\bhours?\b.*\bminutes?\b.*\bseconds?\b|"
    r"\bdd\b.*\bhh\b.*\bmm\b|\b00\s*:\s*\d{2}\s*:\s*\d{2}\b",
    re.I,
)
_ANNOUNCE = re.compile(
    r"announcement|promo[-_ ]?bar|utility[-_ ]?bar|top[-_ ]?bar|"
    r"site-header__announcement|announcement[-_ ]?bar|"
    r"ticker[-_ ]?bar|news[-_ ]?bar|sale[-_ ]?banner|"
    r"header[-_ ]?banner|promo[-_ ]?banner|campaign[-_ ]?bar|"
    r"shopify-section-announcement|announcement__bar",
    re.I,
)
_LIMITED_OFFER = re.compile(
    r"limited[- ]time|flash\s+sale|sale\s+section|deal\s+of\s+the|"
    r"today\s+only|ends?\s+tonight|weekend\s+sale|"
    r"shop\s+now|shop\s+sale|shop\s+the\s+sale|offer\s+ends|"
    r"hot\s+deals?|mega\s+sale|clearance\s+sale|"
    r"limited[- ]?offer|special\s+offer|promo\s+section",
    re.I,
)
_PRODUCT_CARD = re.compile(
    r"/products/|product-card|grid-product|card--product|product-item|"
    r"product-grid|card-wrapper|product__card|collection-product|"
    r"product-block|grid__item.*product",
    re.I,
)
_LOW_STOCK = re.compile(
    r"only\s+\d+\s+left|low\s+stock|selling\s+fast|almost\s+gone|"
    r"limited\s+stock|hurry[,!]?\s+only|few\s+left|"
    r"stock\s+running\s+low|running\s+low|nearly\s+sold\s+out|"
    r"last\s+\d+\s+(?:left|remaining|in\s+stock)|"
    r"\d+\s+in\s+stock|less\s+than\s+\d+\s+left|"
    r"inventory[-_ ]?(?:low|urgency|counter)|"
    r"stock[-_ ]?(?:counter|urgency|badge)|"
    r"hurrify|foxkit[-_ ]?stock|vital[-_ ]?stock|"
    r"bis[-_ ]?stock|low[-_ ]?inventory|"
    # Hindi / Hinglish common storefront copy
    r"sirf\s+\d+\s+(?:bache|bachе|left)|kam\s+stock|"
    # Spanish / Portuguese / French common
    r"solo\s+quedan?\s+\d+|apenas\s+\d+|plus\s+que\s+\d+|"
    r"nur\s+noch\s+\d+",
    re.I,
)
_QTY_DISCOUNT = re.compile(
    r"buy\s*1\b|buy\s*2\b|buy\s*3\b|buy\s+more\s+save|"
    r"buy\s+\d+\s+get|bogo|bogof|"
    r"quantity\s+break|volume\s+discount|bundle\s+deal|"
    r"package\s+deal|tier(?:ed)?\s+pric|bulk\s+discount|"
    r"multi[-_ ]?pack|value\s+pack|save\s+\d+\s*%\s+when|"
    r"qty[-_ ]?break|quantity[-_ ]?discount|"
    r"bold\s+bundles?|rebuy|upcart|bundle[-_ ]?builder|"
    r"frequently\s+bought|mix\s*(?:&|and)\s*match\s+deal",
    re.I,
)
_STICKY_ATC = re.compile(
    r"sticky[-_]?(?:atc|cart|bar|buy|footer|product|form)|"
    r"fixed[-_]?(?:atc|cart|buy|bar|footer)|"
    r"add-?to-?cart[^\"']*(?:sticky|fixed)|"
    r"(?:sticky|fixed)[^\"']*add-?to-?cart|"
    r"product-form__sticky|sticky-product|"
    r"sticky[-_ ]?add|floating[-_ ]?(?:atc|cart|buy)|"
    r"mobile[-_ ]?sticky[-_ ]?(?:cart|atc|buy)|"
    r"product[-_ ]?sticky|atc[-_ ]?bar|buy[-_ ]?bar|"
    r"sticky-addtocart|fixed-addtocart|"
    r"klaviyo[-_ ]?sticky|growave[-_ ]?sticky|"
    r"compact[-_]?buy|buy[-_]?widget|pinned[-_]?bar|"
    r"scroll[-_ ]?triggered|product[-_ ]?subnav|pdp[-_ ]?bar",
    re.I,
)
_ATC_LABEL = re.compile(
    r"add\s+to\s+cart|buy\s+it\s+now|add\s+to\s+bag|"
    r"add\s+to\s+basket|acheter|añadir\s+al\s+carrito|"
    r"in\s+den\s+warenkorb|カートに追加",
    re.I,
)
_ANNOUNCE_SELECTORS = (
    "[class*='announcement'],[id*='announcement'],"
    "[class*='promo-bar'],[class*='promo_bar'],"
    "[class*='countdown'],[id*='countdown'],"
    "[class*='utility-bar'],[class*='ticker-bar'],"
    "[class*='sale-banner'],[data-section-type*='announcement']"
)


def detect_announcement_countdown(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(home_pages(pages) or pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    has_countdown = search_any(_COUNTDOWN, text, attrs, html)
    has_bar = search_any(_ANNOUNCE, text, attrs, html) or bool(
        soup.select_one(_ANNOUNCE_SELECTORS)
    )
    return bool(has_countdown and (has_bar or search_any(_COUNTDOWN, attrs, html)))


def detect_limited_time_offer(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(home_pages(pages) or pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_LIMITED_OFFER, text, attrs, html):
        return False
    product_hits = len(_PRODUCT_CARD.findall(html)) + len(
        soup.select(
            "[class*='product-card'],[class*='product-item'],"
            "[class*='product-grid'] [href*='/products/'],"
            "[href*='/products/']"
        )
    )
    has_shop = bool(
        re.search(r"shop\s+now|shop\s+sale|shop\s+the\s+sale|view\s+sale", text, re.I)
    )
    has_timer = search_any(_COUNTDOWN, text, attrs, html)
    return product_hits >= 2 and (has_shop or has_timer)


def detect_low_stock(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_LOW_STOCK, text, attrs, html):
        return True
    return bool(
        soup.select_one(
            "[class*='low-stock'],[class*='low_stock'],"
            "[class*='stock-urgency'],[class*='inventory-counter'],"
            "[data-low-stock],[class*='selling-fast']"
        )
    )


def detect_qty_discount(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_QTY_DISCOUNT, text, attrs, html):
        return True
    buy_tiers = len(re.findall(r"\bbuy\s*[123]\b", text, re.I))
    if buy_tiers >= 2:
        return True
    return bool(
        soup.select_one(
            "[class*='quantity-break'],[class*='qty-break'],"
            "[class*='volume-discount'],[class*='bundle-deal'],"
            "[class*='tier-price'],[data-quantity-break]"
        )
    )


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
    if soup.select_one(
        "[class*='sticky-atc'],[class*='sticky_atc'],"
        "[class*='sticky-cart'],[class*='fixed-atc'],"
        "[class*='product-form__sticky'],[class*='sticky-product'],"
        "[class*='buy-bar'],[class*='buy_bar'],[class*='compact-buy'],"
        "[data-sticky-atc],[id*='sticky-atc'],[data-sticky-bar]"
    ):
        return True
    atc_hits = 0
    for tag in soup.find_all(["button", "a", "input"]):
        label = tag.get_text(" ", strip=True)
        aria = str(tag.get("aria-label") or "")
        if _ATC_LABEL.search(label) or _ATC_LABEL.search(aria):
            atc_hits += 1
    if atc_hits >= 2:
        return True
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
            or "fixed-atc" in class_id
        )
        if stickyish and (
            _ATC_LABEL.search(label)
            or "add-to-cart" in class_id
            or "addtocart" in class_id
            or "buy-now" in class_id
        ):
            return True
    return False


URGENCY_DETECTORS = {
    "announcement_countdown": detect_announcement_countdown,
    "limited_time_offer": detect_limited_time_offer,
    "low_stock": detect_low_stock,
    "qty_discount": detect_qty_discount,
    "sticky_atc": detect_sticky_atc,
}
