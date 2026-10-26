"""Day 15 / Track A: real Shopify store checklist QA (soft crawl session)."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path
from types import SimpleNamespace
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.crawl import (  # noqa: E402
    PAGE_STATUS_FETCHED,
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_PRODUCT,
)
from constants.shopify_checklist import CHECKLIST_POINTS, CHECKLIST_TOTAL_POINTS  # noqa: E402
from modules.crawl.fetch import CrawlSession  # noqa: E402
from modules.crawl.links import extract_shopify_product_urls  # noqa: E402
from modules.crawl.page_types import classify_page_type  # noqa: E402
from modules.engines.scoring import compute_checklist_score  # noqa: E402
from modules.engines.shopify_conversion import detect_present_codes  # noqa: E402
from modules.engines.shopify_detect import assess_store_scan  # noqa: E402

SEEDS = [
    "https://icyfreaks.com/",
    "https://schichtschnee.com/products/jacket",
    "https://monstiesco.com/products/monsties-onesie",
    "https://thepookiewear.com/products/pookie-hoodie/",
    "https://palsshred.com/products/handmade-emerald-boucle-pet-hoodie-carrier-soft-dog-cat-pullover-with-pocket-cozy-sling-alternative-for-chihuahua",
    "https://undefinedhoodies.com/products/undefined",
]


def _origin(url: str) -> str:
    p = urlparse(url)
    return f"{p.scheme}://{p.netloc}"


def _page(url: str, html: str, page_type: str, depth: int = 0) -> SimpleNamespace:
    return SimpleNamespace(
        id=None,
        url=url,
        normalized_url=url,
        status=PAGE_STATUS_FETCHED,
        page_type=page_type,
        depth=depth,
        html_body=html,
        html_excerpt=(html or "")[:50000],
        html_storage_key=None,
        title=None,
        response_headers={},
    )


def analyze_store(seed: str) -> dict:
    origin = _origin(seed)
    home_url = origin + "/"
    cart_url = origin + "/cart"
    preferred_product = seed if classify_page_type(seed) == PAGE_TYPE_PRODUCT else None

    with CrawlSession(delay_seconds=3.0, timeout=25.0) as session:
        home = session.fetch(home_url)
        product_url = preferred_product
        if product_url is None and home.html_body:
            discovered = extract_shopify_product_urls(
                home.html_body,
                home_url,
                seed_host=urlparse(origin).netloc,
            )
            product_url = discovered[0] if discovered else None

        product = session.fetch(product_url) if product_url else None
        # Dead PDP (404) → fall back to a live product discovered on home.
        if (
            product is not None
            and product.status_code >= 400
            and home.html_body
        ):
            for candidate in extract_shopify_product_urls(
                home.html_body,
                home_url,
                seed_host=urlparse(origin).netloc,
            ):
                if candidate.rstrip("/") == (product_url or "").rstrip("/"):
                    continue
                alt = session.fetch(candidate)
                if alt.status_code < 400 and alt.html_body:
                    product_url = candidate
                    product = alt
                    break

        cart = session.fetch(cart_url)

    pages: list[SimpleNamespace] = []
    if home.html_body and home.status_code < 400:
        pages.append(_page(home.final_url, home.html_body, PAGE_TYPE_HOME, 0))
    if product and product.html_body and product.status_code < 400:
        pages.append(
            _page(product.final_url, product.html_body, PAGE_TYPE_PRODUCT, 1)
        )
    if cart.html_body and cart.status_code < 400:
        pages.append(_page(cart.final_url, cart.html_body, PAGE_TYPE_CART, 1))

    website = SimpleNamespace(url=home_url, domain=urlparse(origin).netloc)
    audit = SimpleNamespace(id=None, website=website, website_id=None)

    present: set[str] = set()
    if pages:
        present = detect_present_codes(audit, pages)  # type: ignore[arg-type]

    score = float(compute_checklist_score(present))
    assessment = assess_store_scan(audit, pages)  # type: ignore[arg-type]
    by_code = {p.code: (p.code in present) for p in CHECKLIST_POINTS}
    missing = [p.code for p in CHECKLIST_POINTS if p.code not in present]

    return {
        "seed": seed,
        "origin": origin,
        "pages": {
            "home": {
                "url": home_url,
                "status": home.status_code,
                "bytes": len(home.html_body or ""),
                "error": home.error_message,
            },
            "product": {
                "url": product_url,
                "status": None if product is None else product.status_code,
                "bytes": None if product is None else len(product.html_body or ""),
                "error": "no_product_url"
                if product is None
                else product.error_message,
            },
            "cart": {
                "url": cart_url,
                "status": cart.status_code,
                "bytes": len(cart.html_body or ""),
                "error": cart.error_message,
            },
        },
        "pages_used": len(pages),
        "shopify_confidence": assessment.confidence,
        "looks_like_shopify": assessment.looks_like_shopify,
        "warning_code": assessment.warning_code,
        "overall": score,
        "present_count": len(present),
        "total": CHECKLIST_TOTAL_POINTS,
        "present": sorted(present),
        "missing": missing,
        "by_code": by_code,
    }


def main() -> None:
    rows = []
    print("=== Day 2 soft-crawl real-store QA ===")
    for i, seed in enumerate(SEEDS, 1):
        print(f"\n[{i}/{len(SEEDS)}] {seed}")
        row = analyze_store(seed)
        rows.append(row)
        prod = row["pages"]["product"]
        print(
            f"  pages={row['pages_used']} overall={row['overall']} "
            f"({row['present_count']}/{row['total']}) "
            f"shopify={row['looks_like_shopify']} conf={row['shopify_confidence']} "
            f"warn={row['warning_code']}"
        )
        print(
            f"  fetch home={row['pages']['home']['status']} "
            f"product={prod['status']}({prod['error']}) url={prod['url']} "
            f"cart={row['pages']['cart']['status']}"
        )
        print(f"  present: {', '.join(row['present']) or '(none)'}")
        time.sleep(4.0)

    usable = [r for r in rows if r["pages_used"] > 0]
    products_ok = sum(
        1
        for r in rows
        if isinstance(r["pages"]["product"]["status"], int)
        and r["pages"]["product"]["status"] < 400
    )
    print("\n=== Summary ===")
    print(f"stores={len(rows)} product_ok={products_ok}/{len(rows)}")
    for point in CHECKLIST_POINTS:
        hits = sum(1 for r in usable if r["by_code"].get(point.code))
        rate = (100 * hits / len(usable)) if usable else 0
        print(f"  {point.code:28s} {hits}/{len(usable)} ({rate:5.1f}%)  [{point.group}]")

    out = ROOT / "scripts" / "_day15_real_stores_qa.json"
    out.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    print(f"\nWrote {out}")
    if products_ok < len(rows):
        raise SystemExit(f"product fetch incomplete: {products_ok}/{len(rows)}")
    print("day2 soft-crawl QA OK — all stores got a product page")


if __name__ == "__main__":
    main()
