"""Layer 2 — Playwright behavior probes.

Verifies a few high-value checklist points after JS hydrate / scroll / click.
Failures are non-fatal: callers fall back to Layer 1 HTML detectors.
"""

from __future__ import annotations

import logging
import re
from typing import Any
from urllib.parse import urlparse

from config.settings import get_settings
from constants.crawl import (
    PAGE_STATUS_FAILED,
    PAGE_STATUS_FETCHED,
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_PRODUCT,
)
from modules.audits.models import Audit, AuditPage
from modules.crawl.page_types import classify_page_type
from modules.engines.detectors.common import fetched_pages, pages_by_type
from utils.url_validation import UrlSecurityError, validate_public_url

logger = logging.getLogger(__name__)

# Codes this layer can confirm (OR-merged into Layer 1 present set).
BEHAVIORAL_CODES = frozenset(
    {
        "sticky_atc",
        "product_faq",
        "footer_faq",
        "express_pay",
        "reviews_section",
    }
)

_BROWSER_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)

_STICKY_JS = """
() => {
  const atcRe = /add\\s*to\\s*cart|buy\\s*it\\s*now|add\\s*to\\s*bag|preorder/i;
  const stickyRe =
    /sticky|fixed[-_]?atc|sticky[-_]?atc|sticky[-_]?cart|product-form__sticky|buy[-_]?bar|compact[-_]?buy|subnav|scroll[-_]?bar/i;
  const clsOf = (el) => {
    const raw = el.className;
    const cls =
      typeof raw === "string" ? raw : (raw && raw.baseVal) || el.getAttribute("class") || "";
    return `${cls} ${el.id || ""} ${el.getAttribute("data-testid") || ""}`.toLowerCase();
  };
  const isAtcEl = (el) => {
    const text = (
      el.innerText ||
      el.value ||
      el.getAttribute("aria-label") ||
      ""
    )
      .slice(0, 160)
      .toLowerCase();
    const blob = `${text} ${clsOf(el)}`;
    return (
      atcRe.test(text) ||
      /add[-_]?to[-_]?cart|addtocart|product-form|buy[-_]?now|shopify-payment/.test(blob)
    );
  };
  const inFixedStickyShell = (el) => {
    let node = el;
    for (let depth = 0; depth < 16 && node; depth += 1) {
      const style = window.getComputedStyle(node);
      const pos = style.position || "";
      const stickyish = pos === "fixed" || pos === "sticky" || stickyRe.test(clsOf(node));
      if (stickyish) {
        const rect = node.getBoundingClientRect();
        const visible =
          rect.width > 80 &&
          rect.height > 10 &&
          style.visibility !== "hidden" &&
          style.display !== "none" &&
          style.opacity !== "0";
        if (visible) return true;
      }
      node = node.parentElement;
    }
    return false;
  };

  const atcNodes = Array.from(
    document.querySelectorAll(
      'button, a[href*="/cart"], input[type="submit"], [role="button"], [name="add"]'
    )
  ).filter(isAtcEl);

  if (atcNodes.some(inFixedStickyShell)) return true;
  if (atcNodes.length >= 2 && atcNodes.filter(inFixedStickyShell).length >= 1) {
    return true;
  }

  const shells = document.querySelectorAll(
    "header, nav, aside, section, form, div"
  );
  const vh = window.innerHeight || 800;
  for (const root of shells) {
    const style = window.getComputedStyle(root);
    if (style.position !== "fixed" && style.position !== "sticky") continue;
    const rect = root.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 20 || rect.height > 280) continue;
    const nearTop = rect.top <= 320;
    const nearBottom = rect.bottom >= vh - 48;
    if (!nearTop && !nearBottom) continue;
    const hits = root.querySelectorAll("button, a, [role='button'], [name='add']");
    for (const hit of hits) {
      if (isAtcEl(hit)) return true;
    }
  }

  return false;
}
"""

_FAQ_CLICK_JS = """
() => {
  const candidates = Array.from(
    document.querySelectorAll(
      "details summary, [class*='faq'] button, [class*='accordion'] button, [class*='accordion'] [role='button'], [data-accordion] button, [aria-expanded='false']"
    )
  ).slice(0, 8);
  for (const el of candidates) {
    try { el.click(); } catch (e) {}
  }
  const openDetails = document.querySelectorAll('details[open]').length;
  const expanded = document.querySelectorAll('[aria-expanded="true"]').length;
  const faqRoots = document.querySelectorAll(
    "[class*='faq'], [id*='faq'], [class*='accordion'], details"
  ).length;
  return { openDetails, expanded, faqRoots };
}
"""

_EXPRESS_JS = """
() => {
  const sel = [
    "[data-shopify='payment-button']",
    "shopify-accelerated-checkout",
    "shopify-accelerated-checkout-cart",
    ".shopify-payment-button",
    ".additional-checkout-buttons",
    "[class*='shop-pay']",
    "[class*='apple-pay']",
    "[class*='google-pay']",
    "[class*='gpay']",
    "[class*='paypal']",
    "[aria-label*='Shop Pay']",
    "[aria-label*='Apple Pay']",
    "[aria-label*='Google Pay']",
    "[aria-label*='PayPal']",
  ].join(',');
  if (document.querySelector(sel)) return true;
  const blob = document.body ? document.body.innerText.slice(0, 8000) : '';
  return /shop\\s*pay|apple\\s*pay|google\\s*pay|paypal|express\\s*checkout/i.test(blob);
}
"""

_REVIEWS_JS = """
() => {
  const sel = [
    "[class*='yotpo']",
    "[class*='judgeme']",
    "[class*='jdgm']",
    "[class*='okendo']",
    "[class*='loox']",
    "[class*='stamped']",
    "[id*='reviews']",
    "[class*='customer-reviews']",
    "[class*='product-reviews']",
    "[class*='review-list']",
  ].join(',');
  const roots = Array.from(document.querySelectorAll(sel));
  if (roots.length >= 1) {
    const text = roots.map(r => (r.innerText || '').trim()).join(' ');
    if (text.length > 20 || roots.some(r => r.querySelectorAll('*').length >= 3)) return true;
  }
  const body = document.body ? document.body.innerText.slice(0, 12000) : '';
  return /\\b\\d+\\s+reviews?\\b|verified\\s+buyer|write\\s+a\\s+review|rating\\s+breakdown/i.test(body);
}
"""


def _page_url(page: AuditPage) -> str:
    return (getattr(page, "normalized_url", None) or getattr(page, "url", "") or "").strip()


def _probe_product_pages(pages: list[AuditPage]) -> list[AuditPage]:
    """Fetched PDPs first; else failed PDP URLs (Shopify often 429s httpx but allows Playwright)."""
    fetched = pages_by_type(pages, PAGE_TYPE_PRODUCT)
    if fetched:
        return fetched
    retryable: list[AuditPage] = []
    for page in pages:
        url = _page_url(page)
        if not url or classify_page_type(url) != PAGE_TYPE_PRODUCT:
            continue
        status = getattr(page, "status", None)
        if status == PAGE_STATUS_FETCHED:
            retryable.append(page)
            continue
        if status != PAGE_STATUS_FAILED:
            continue
        err = (getattr(page, "error_message", None) or "").lower()
        code = (getattr(page, "status_code", None) or 0)
        if code == 429 or "429" in err or "rate" in err or "4xx" in err or "http_4" in err:
            retryable.append(page)
    return retryable


def _pick_probe_pages(pages: list[AuditPage], max_pages: int) -> list[tuple[str, str]]:
    """Return [(page_type, url), ...] preferring product → home → cart."""
    picked: list[tuple[str, str]] = []
    seen: set[str] = set()

    def add(page_type: str, candidates: list[AuditPage]) -> None:
        for page in candidates:
            if len(picked) >= max_pages:
                return
            url = _page_url(page)
            if not url or url in seen:
                continue
            seen.add(url)
            picked.append((page_type, url))

    product_candidates = _probe_product_pages(pages)
    if product_candidates:
        add(PAGE_TYPE_PRODUCT, product_candidates[:1])
    slots_left = max(0, max_pages - len(picked))
    if slots_left > 0:
        add(
            PAGE_TYPE_HOME,
            pages_by_type(pages, PAGE_TYPE_HOME) or fetched_pages(pages)[:1],
        )
    slots_left = max(0, max_pages - len(picked))
    if slots_left > 0:
        add(PAGE_TYPE_CART, pages_by_type(pages, PAGE_TYPE_CART))
    return picked


def _safe_goto_url(url: str) -> str | None:
    if url.startswith("file:"):
        return url
    try:
        safe, _ = validate_public_url(url, resolve_dns=True)
        return safe
    except UrlSecurityError:
        return None


def _probe_sticky(page: Any) -> bool:
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(250)
    if page.evaluate(_STICKY_JS):
        return True
    scroll_tops = [350, 650, 950, 1400, 1900, 2600]
    max_y = page.evaluate(
        "() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight, 1800)"
    )
    for y in scroll_tops:
        if y > max_y:
            continue
        page.evaluate(f"() => window.scrollTo(0, {int(y)})")
        page.wait_for_timeout(320)
        if page.evaluate(_STICKY_JS):
            return True
    page.evaluate("() => window.scrollTo(0, Math.max(document.body.scrollHeight, 1200))")
    page.wait_for_timeout(500)
    return bool(page.evaluate(_STICKY_JS))


def _probe_faq(page: Any, *, footer_bias: bool) -> bool:
    result = page.evaluate(_FAQ_CLICK_JS) or {}
    open_details = int(result.get("openDetails") or 0)
    expanded = int(result.get("expanded") or 0)
    faq_roots = int(result.get("faqRoots") or 0)
    if open_details >= 1 or expanded >= 1:
        return True
    if faq_roots >= 1:
        # Accordion markup present after hydrate even if click blocked.
        text = page.evaluate("() => (document.body && document.body.innerText || '').slice(0, 10000)")
        if footer_bias:
            return bool(
                page.query_selector("footer, [class*='footer'], [role='contentinfo']")
            ) and bool(faq_roots)
        return bool(
            re.search(r"faq|frequently\s+asked|shipping|returns?", str(text or ""), re.I)
        )
    return False


def _run_on_page(page: Any, page_type: str, present: set[str]) -> None:
    if page_type == PAGE_TYPE_PRODUCT:
        try:
            if "sticky_atc" not in present and _probe_sticky(page):
                present.add("sticky_atc")
        except Exception:  # noqa: BLE001
            logger.debug("sticky_atc probe failed", exc_info=True)
        try:
            if "product_faq" not in present and _probe_faq(page, footer_bias=False):
                present.add("product_faq")
        except Exception:  # noqa: BLE001
            logger.debug("product_faq probe failed", exc_info=True)
        try:
            if "reviews_section" not in present and page.evaluate(_REVIEWS_JS):
                present.add("reviews_section")
        except Exception:  # noqa: BLE001
            logger.debug("reviews_section probe failed", exc_info=True)
        try:
            if "express_pay" not in present and page.evaluate(_EXPRESS_JS):
                present.add("express_pay")
        except Exception:  # noqa: BLE001
            logger.debug("express_pay probe failed", exc_info=True)

    elif page_type == PAGE_TYPE_HOME:
        try:
            if "footer_faq" not in present and _probe_faq(page, footer_bias=True):
                present.add("footer_faq")
        except Exception:  # noqa: BLE001
            logger.debug("footer_faq probe failed", exc_info=True)
        try:
            if "reviews_section" not in present and page.evaluate(_REVIEWS_JS):
                present.add("reviews_section")
        except Exception:  # noqa: BLE001
            logger.debug("reviews_section home probe failed", exc_info=True)

    elif page_type == PAGE_TYPE_CART:
        try:
            if "express_pay" not in present and page.evaluate(_EXPRESS_JS):
                present.add("express_pay")
        except Exception:  # noqa: BLE001
            logger.debug("express_pay cart probe failed", exc_info=True)


def run_behavioral_probes(
    audit: Audit,
    pages: list[AuditPage],
    *,
    allow_file_urls: bool = False,
) -> set[str]:
    """
    Open up to N crawled URLs in Playwright and return checklist codes confirmed live.
    Never raises — empty set on disable / import error / total failure.
    """
    settings = get_settings()
    if not settings.crawl_behavioral_probes_enabled:
        return set()

    targets = _pick_probe_pages(pages, max(1, int(settings.crawl_behavioral_max_pages)))
    if not targets:
        return set()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        logger.info("behavioral probes skipped: playwright not installed")
        return set()

    present: set[str] = set()
    timeout_ms = max(3000, int(settings.crawl_behavioral_timeout_ms))
    settle_ms = max(0, int(settings.crawl_behavioral_settle_ms))
    width = int(settings.crawl_screenshot_width)
    height = int(settings.crawl_screenshot_height)

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            try:
                context = browser.new_context(
                    viewport={"width": width, "height": height},
                    user_agent=_BROWSER_UA,
                )
                page = context.new_page()
                for page_type, url in targets:
                    if url.startswith("file:") and not allow_file_urls:
                        # Production path never uses file://; tests pass allow_file_urls.
                        continue
                    safe = url if url.startswith("file:") else _safe_goto_url(url)
                    if not safe:
                        continue
                    # Skip obviously non-http(s) in production path
                    if not safe.startswith("file:"):
                        scheme = urlparse(safe).scheme.lower()
                        if scheme not in {"http", "https"}:
                            continue
                    try:
                        page.goto(safe, wait_until="domcontentloaded", timeout=timeout_ms)
                        try:
                            page.wait_for_load_state("networkidle", timeout=min(8000, timeout_ms))
                        except Exception:  # noqa: BLE001
                            pass
                        if settle_ms:
                            page.wait_for_timeout(settle_ms)
                        _run_on_page(page, page_type, present)
                    except Exception:  # noqa: BLE001
                        logger.debug(
                            "behavioral probe navigation failed audit=%s url=%s",
                            getattr(audit, "id", None),
                            url,
                            exc_info=True,
                        )
                        continue
                context.close()
            finally:
                browser.close()
    except Exception:  # noqa: BLE001
        logger.warning(
            "behavioral probes failed audit=%s",
            getattr(audit, "id", None),
            exc_info=True,
        )
        return set()

    return present & BEHAVIORAL_CODES
