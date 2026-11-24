"""Day 4–5: Urgency + Trust HTML detectors (unit)."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from modules.engines.detectors import ACTIVE_DETECTORS  # noqa: E402
from modules.engines.detectors.trust import TRUST_DETECTORS  # noqa: E402
from modules.engines.detectors.urgency import URGENCY_DETECTORS  # noqa: E402
from modules.engines.runner import default_engines  # noqa: E402
from modules.engines.scoring import compute_checklist_score  # noqa: E402
from modules.engines.shopify_conversion import (  # noqa: E402
    DETECTORS,
    detect_present_codes,
)

URGENCY_CODES = tuple(URGENCY_DETECTORS)
TRUST_CODES = tuple(TRUST_DETECTORS)


def _page(
    *,
    url: str,
    page_type: str,
    html: str,
    depth: int = 0,
) -> SimpleNamespace:
    return SimpleNamespace(
        id=uuid.uuid4(),
        url=url,
        normalized_url=url,
        title="Demo",
        status="fetched",
        depth=depth,
        page_type=page_type,
        html_storage_key=None,
        html_excerpt=html,
    )


HOME_RICH = """
<html><body>
  <div class="announcement-bar" data-countdown="true">
    Sale ends in 02 days 04 hours 11 mins 05 seconds
  </div>
  <section class="limited-time-offer sale-section">
    <h2>Limited-time offer</h2>
    <div class="countdown-timer">Ends in 12:00:00</div>
    <a class="product-card" href="/products/a">A</a>
    <a class="product-card" href="/products/b">B</a>
    <a class="product-card" href="/products/c">C</a>
    <a href="/collections/sale">Shop Now</a>
  </section>
  <div class="logo-slider marquee brand-logos">As seen in Forbes Vogue</div>
  <section class="trust-benefits">
    <div>Fast shipping 2-3 days</div>
    <div>Secure payments</div>
    <div>Money-back guarantee</div>
    <div>24/7 customer support</div>
  </section>
  <img alt="Visa" src="/visa.svg"/>
  <img alt="PayPal" src="/paypal.svg"/>
</body></html>
"""

PRODUCT_RICH = """
<html><body>
  <div class="product-rating">★★★★★ 4.8/5 – Loved by 1000+ Happy Customers</div>
  <h1>Blue Tee</h1>
  <p class="low-stock">Only 3 left in stock — selling fast!</p>
  <div class="qty-packages">
    <button>Buy 1</button><button>Buy 2</button><button>Buy 3 — best value</button>
  </div>
  <div class="sticky-atc" style="position:sticky;bottom:0">
    <button>Add to Cart</button>
  </div>
  <section id="reviews" class="customer-reviews">
    <h2>Customer reviews</h2>
    <div class="rating-breakdown">5 star (80%) 4 star (15%)</div>
    <div class="review verified-buyer">Great product
      <img class="review-photo" alt="Customer photo" src="/ugc-photo-1.jpg"/>
    </div>
    <div class="review">Works well
      <img class="review-image" alt="Buyer photo" src="/ugc-photo-2.jpg"/>
    </div>
    <button aria-label="Photo reviews">With photos</button>
  </section>
  <section class="video-reviews">
    <h3>Customer review videos</h3>
    <iframe src="https://www.youtube.com/embed/abc123"></iframe>
    <video src="/ugc1.mp4"></video>
  </section>
  <div class="payment-icons">We accept Visa Mastercard Shop Pay</div>
</body></html>
"""

EMPTY = "<html><body><h1>Plain store</h1><p>Hello</p></body></html>"


def main() -> None:
    assert set(URGENCY_CODES) == {
        "announcement_countdown",
        "limited_time_offer",
        "low_stock",
        "qty_discount",
        "sticky_atc",
    }
    assert set(TRUST_CODES) == {
        "review_videos",
        "payment_logos",
        "reviews_section",
        "photo_reviews",
        "rating_above_title",
        "brand_marquee",
        "trust_benefits",
    }
    day45 = set(URGENCY_CODES) | set(TRUST_CODES)
    assert day45 <= set(ACTIVE_DETECTORS)
    for code in day45:
        assert DETECTORS[code].__name__ != "_stub_missing", code
        assert code in DETECTORS

    audit = SimpleNamespace(id=uuid.uuid4())
    empty_pages = [
        _page(url="https://shop.example.com/", page_type="home", html=EMPTY),
        _page(
            url="https://shop.example.com/products/x",
            page_type="product",
            html=EMPTY,
            depth=1,
        ),
    ]
    empty_present = detect_present_codes(audit, empty_pages)  # type: ignore[arg-type]
    for code in day45:
        assert code not in empty_present, f"false positive: {code}"

    rich_pages = [
        _page(url="https://shop.example.com/", page_type="home", html=HOME_RICH),
        _page(
            url="https://shop.example.com/products/blue-tee",
            page_type="product",
            html=PRODUCT_RICH,
            depth=1,
        ),
    ]
    present = detect_present_codes(audit, rich_pages)  # type: ignore[arg-type]
    missing = [c for c in day45 if c not in present]
    assert not missing, f"detectors missed: {missing}; got={sorted(present)}"

    # Engine scores: sale/stock/buy + social/brand groups full on this fixture
    engines = default_engines()
    scores = {}
    for engine in engines:
        result = engine.run(audit, rich_pages)  # type: ignore[arg-type]
        scores[result.category] = result.score
    assert scores["sale_urgency"] == 100.0, scores
    assert scores["stock_pressure"] == 100.0, scores
    assert scores["buy_bar"] == 100.0, scores
    assert scores["social_proof"] == 100.0, scores
    assert scores["brand_trust"] == 100.0, scores

    day45_present = {c for c in present if c in day45}
    overall = float(compute_checklist_score(day45_present))
    assert abs(overall - round(12 * 100 / 23, 2)) < 0.01, overall

    print(
        "day4_5 detectors OK",
        "urgency",
        len(URGENCY_CODES),
        "trust",
        len(TRUST_CODES),
        "present",
        sorted(day45_present),
        "overall_partial",
        overall,
        "scores",
        scores,
    )


if __name__ == "__main__":
    main()
