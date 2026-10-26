"""Unit check: photo_reviews detector catches customer UGC photos."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from modules.engines.detectors.trust import detect_photo_reviews  # noqa: E402


def _page(html: str, *, page_type: str = "product") -> SimpleNamespace:
    return SimpleNamespace(
        id=uuid.uuid4(),
        url="https://demo.myshopify.com/products/mug",
        normalized_url="https://demo.myshopify.com/products/mug",
        page_type=page_type,
        status="fetched",
        html_excerpt=html,
        title="Mug",
        depth=1,
    )


def main() -> None:
    audit = SimpleNamespace(id=uuid.uuid4())

    filter_ui = _page(
        """
        <section class="reviews">
          <button aria-label="With photos">With photos</button>
          <div class="review">Great mug</div>
        </section>
        """
    )
    assert detect_photo_reviews(audit, [filter_ui]) is True

    ugc_imgs = _page(
        """
        <div class="yotpo-reviews">
          <div class="yotpo-review">
            <img class="yotpo-review-image" src="/cdn/review1.jpg" alt="customer photo" />
            <img src="/cdn/review2.jpg" alt="buyer photo in use" />
          </div>
        </div>
        """
    )
    assert detect_photo_reviews(audit, [ugc_imgs]) is True

    text_only = _page(
        """
        <section class="product-reviews">
          <h2>Customer reviews</h2>
          <p>Based on 12 reviews</p>
          <div class="review">Nice product</div>
          <div class="review">Works well</div>
        </section>
        """
    )
    assert detect_photo_reviews(audit, [text_only]) is False

    print("photo_reviews detector OK")


if __name__ == "__main__":
    main()
