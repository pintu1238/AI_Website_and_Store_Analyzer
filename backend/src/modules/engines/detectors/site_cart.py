"""Day 7 — Site & cart checklist detectors (Layer 1 pattern pack)."""

from __future__ import annotations

import re

from modules.audits.models import Audit, AuditPage
from modules.engines.detectors.common import (
    cart_pages,
    html_attrs_blob,
    home_pages,
    join_html,
    product_pages,
    search_any,
    soup_and_text,
)

_CART_QTY = re.compile(
    r"quantity|qty|cart[-_ ]?quantity|update\s+cart|\bminus\b|\bplus\b|"
    r"name=[\"']updates|updates\[\]|cart-qty|js-qty|"
    r"quantity[-_ ]?selector|qty[-_ ]?input|cart__qty",
    re.I,
)
_CART_SUBTOTAL = re.compile(
    r"subtotal|cart\s+total|estimated\s+total|order\s+summary|"
    r"total\s+price|cart[-_ ]?subtotal|grand\s+total",
    re.I,
)
_CART_CHECKOUT = re.compile(
    r"check\s*out|checkout|proceed\s+to\s+checkout|buy\s+it\s+now|"
    r"go\s+to\s+checkout|secure\s+checkout|complete\s+purchase",
    re.I,
)
_EMPTY_CART = re.compile(
    r"cart\s+is\s+empty|empty[-_ ]?cart|your\s+bag\s+is\s+empty|"
    r"no\s+items?\s+in\s+(?:your\s+)?cart|cart\s+empty|"
    r"nothing\s+in\s+(?:your\s+)?(?:cart|bag)",
    re.I,
)
_FOOTER_FAQ = re.compile(
    r"faq|frequently\s+asked\s+questions?|help\s+center|"
    r"common\s+questions?|customer\s+care\s+faq",
    re.I,
)
_RELATED = re.compile(
    r"you\s+may\s+also\s+like|frequently\s+bought\s+together|"
    r"complete\s+(?:the|your)\s+look|related\s+products|"
    r"recommended\s+(?:products|for\s+you)|"
    r"customers\s+also\s+(?:bought|viewed|liked)|"
    r"pair\s+it\s+with|similar\s+products|more\s+like\s+this|"
    r"you\s+might\s+(?:also\s+)?(?:like|love)|"
    r"bought\s+together|complementary\s+products|"
    r"rebuy|cross[-_ ]?sell|upsell",
    re.I,
)
_WISHLIST = re.compile(
    r"wishlist|wish\s*list|save\s+for\s+later|add\s+to\s+wishlist|"
    r"add\s+to\s+(?:favorites?|favourites?)|"
    r"favorite|favourite|swym|growave|wishlist[-_ ]?hero|"
    r"heo[-_ ]?wishlist|smart[-_ ]?wishlist|"
    r"save\s+item|heart[-_ ]?(?:icon|button)",
    re.I,
)
_EXPRESS_PAY = re.compile(
    r"shop\s*pay|shopify[-_\s]?pay|apple\s*pay|google\s*pay|\bgpay\b|"
    r"paypal|pay\s*pal|amazon\s*pay|samsung\s*pay|"
    r"additional[-_\s]?checkout[-_\s]?buttons?|"
    r"dynamic[-_\s]?checkout|accelerated[-_\s]?checkout|"
    r"express[-_\s]?checkout|wallet[-_\s]?button|"
    r"payment[-_\s]?request[-_\s]?button|"
    r"shopify-payment-button|more[-_\s]?payment[-_\s]?options|"
    r"buy\s+with\s+(?:apple|google|paypal|shop)|"
    r"checkout\s+with\s+(?:apple|google|paypal|shop)",
    re.I,
)
_EXPRESS_SELECTORS = (
    "[data-shopify='payment-button'],"
    "shopify-accelerated-checkout,"
    "shopify-accelerated-checkout-cart,"
    ".shopify-payment-button,"
    ".additional-checkout-buttons,"
    "[class*='shop-pay'],[class*='shopify-pay'],"
    "[class*='apple-pay'],[class*='apple_pay'],[id*='apple-pay'],"
    "[class*='google-pay'],[class*='google_pay'],[class*='gpay'],"
    "[class*='paypal'],[id*='paypal'],"
    "[class*='amazon-pay'],[class*='express-checkout'],"
    "[data-testid*='apple-pay'],[data-testid*='google-pay'],"
    "[aria-label*='Shop Pay'],[aria-label*='Apple Pay'],"
    "[aria-label*='Google Pay'],[aria-label*='PayPal'],"
    "[name*='payment-request']"
)


def detect_cart_layout(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = cart_pages(pages)
    html = join_html(targets) if targets else ""
    if not html.strip():
        html = join_html(pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    has_qty = search_any(_CART_QTY, text, attrs, html) or bool(
        soup.select_one(
            "input[name^='updates'],input[name*='quantity'],"
            "[class*='quantity'],[class*='cart-qty'],[data-quantity],"
            "[class*='qty-']"
        )
    )
    has_subtotal = search_any(_CART_SUBTOTAL, text, attrs, html)
    has_checkout = search_any(_CART_CHECKOUT, text, attrs, html) or bool(
        soup.select_one(
            "button[name='checkout'],input[name='checkout'],"
            "[href*='/checkout'],[class*='checkout']"
        )
    )
    has_line_item = bool(
        re.search(
            r"/products/|cart[-_ ]?item|line[-_ ]?item|cart__product|cart-drawer",
            html,
            re.I,
        )
    ) or bool(
        soup.select_one(
            "[class*='cart-item'],[class*='line-item'],"
            "[class*='cart__item'],[id*='CartItem']"
        )
    )
    empty_state = bool(
        _EMPTY_CART.search(text)
        or _EMPTY_CART.search(attrs)
        or _EMPTY_CART.search(html)
    )
    if has_qty and has_subtotal and has_checkout and has_line_item:
        return True
    if empty_state and has_checkout and (has_subtotal or has_qty or has_line_item):
        return True
    return False


def detect_footer_faq(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = home_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_FOOTER_FAQ, text, attrs, html):
        return False
    footer = soup.find("footer") or soup.select_one(
        "[class*='footer'],[id*='footer'],[role='contentinfo']"
    )
    faq_nodes = soup.select(
        "[class*='faq'],[id*='faq'],[href*='faq'],[href*='/pages/faq']"
    )
    if footer and faq_nodes:
        return True
    if footer and _FOOTER_FAQ.search(footer.get_text(" ", strip=True)):
        return True
    return bool(faq_nodes) and bool(
        re.search(r"shipping|returns?|orders?|delivery|refund", text, re.I)
    )


def detect_related_products(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages) or home_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_RELATED, text, attrs, html):
        return False
    product_links = soup.select("[href*='/products/']")
    related_nodes = soup.select(
        "[class*='related'],[class*='recommend'],[class*='also-like'],"
        "[class*='also_like'],[class*='bought-together'],"
        "[class*='complementary'],[id*='related'],"
        "[class*='product-recommendations'],[class*='upsell'],"
        "[class*='cross-sell']"
    )
    return len(product_links) >= 2 or len(related_nodes) >= 1


def detect_wishlist(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages) or home_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_WISHLIST, text, attrs, html):
        return True
    if soup.select_one(
        "[class*='wishlist'],[id*='wishlist'],"
        "[aria-label*='wishlist'],[aria-label*='favorite'],"
        "[aria-label*='favourite'],[data-wishlist],"
        "[class*='swym'],[class*='growave']"
    ):
        return True
    for tag in soup.find_all(["button", "a", "span", "svg"]):
        blob = " ".join(
            [
                " ".join(tag.get("class") or []),
                str(tag.get("id") or ""),
                str(tag.get("aria-label") or ""),
                str(tag.get("name") or ""),
                str(tag.get("title") or ""),
                tag.get_text(" ", strip=True),
            ]
        ).lower()
        if _WISHLIST.search(blob):
            return True
    return False


def detect_express_pay(audit: Audit, pages: list[AuditPage]) -> bool:
    """Shop Pay / Apple Pay / Google Pay / PayPal near cart, PDP, or home."""
    targets = cart_pages(pages) or product_pages(pages) or home_pages(pages) or pages
    html = join_html(targets) if targets else join_html(pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if soup.select_one(_EXPRESS_SELECTORS):
        return True
    if search_any(_EXPRESS_PAY, text, attrs, html):
        return True
    for tag in soup.find_all(["script", "iframe", "button", "div", "a"]):
        blob = " ".join(
            [
                " ".join(tag.get("class") or []),
                str(tag.get("id") or ""),
                str(tag.get("src") or ""),
                str(tag.get("aria-label") or ""),
                str(tag.get("data-testid") or ""),
                tag.get_text(" ", strip=True)[:200],
            ]
        )
        if _EXPRESS_PAY.search(blob):
            return True
    return False


SITE_CART_DETECTORS = {
    "cart_layout": detect_cart_layout,
    "footer_faq": detect_footer_faq,
    "related_products": detect_related_products,
    "wishlist": detect_wishlist,
    "express_pay": detect_express_pay,
}
