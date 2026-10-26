"""Rule-based tips when Ollama is down or returns invalid JSON."""

from __future__ import annotations

from typing import Any

from modules.ai.schemas import RecommendationItem

_TIPS: dict[str, tuple[str, str]] = {
    "announcement_countdown": (
        "Add an announcement-bar countdown",
        "Show a limited-time offer countdown in the theme announcement bar tied to a real end date.",
    ),
    "limited_time_offer": (
        "Build a limited-time offer section",
        "Add a sale section with 3–4 products, a countdown, and a clear Shop Now CTA.",
    ),
    "low_stock": (
        "Show honest low-stock urgency",
        "Display inventory urgency above Add to Cart when stock is low (theme setting or app).",
    ),
    "qty_discount": (
        "Add quantity discounts",
        "Offer Buy 1/2/3 progressive pricing via Shopify Functions or an offers app.",
    ),
    "sticky_atc": (
        "Enable sticky Add to Cart",
        "Keep ATC visible while scrolling the product page (theme sticky ATC or app).",
    ),
    "review_videos": (
        "Add customer review videos",
        "Embed 3–4 UGC/review videos on the PDP (reviews app or video metafields).",
    ),
    "payment_logos": (
        "Show payment method logos",
        "Place accepted payment logos near reviews or checkout trust UI.",
    ),
    "reviews_section": (
        "Strengthen the reviews section",
        "Render star breakdown, photos, and verified-buyer signals on the PDP.",
    ),
    "rating_above_title": (
        "Move rating above the title",
        "Place average stars and review count above the product title.",
    ),
    "brand_marquee": (
        "Add a brand/media marquee",
        "Add a continuously scrolling press or partner logo section.",
    ),
    "trust_benefits": (
        "Complete trust benefits",
        "Show shipping, secure payments, money-back, and support benefits clearly.",
    ),
    "pdp_basics": (
        "Complete product page basics",
        "Ensure title, price/discount, stock, category, ratings, and sales proof are visible.",
    ),
    "product_faq": (
        "Add a product FAQ",
        "Add a PDP FAQ accordion covering product, shipping, and returns.",
    ),
    "benefit_bullets": (
        "Add benefit bullets near ATC",
        "Place 3–5 concrete benefit bullets beside the buy box.",
    ),
    "color_size": (
        "Expose color/size selectors",
        "Make variant color swatches and sizes clickable and clear.",
    ),
    "comparison": (
        "Add a comparison section",
        "Show your product vs typical alternatives with honest feature rows.",
    ),
    "how_to_use": (
        "Add how-to-use steps",
        "Add a short illustrated how-to-use section on the PDP.",
    ),
    "cart_layout": (
        "Fix cart layout basics",
        "Ensure cart shows line items, quantity, subtotal, and checkout.",
    ),
    "footer_faq": (
        "Add FAQ above the footer",
        "Place a site-wide FAQ accordion just above the footer.",
    ),
    "related_products": (
        "Enable related products",
        "Show You May Also Like / FBT recommendations on PDP and cart.",
    ),
    "wishlist": (
        "Add wishlist control",
        "Add a save-to-wishlist control on the product page.",
    ),
}


def _code_from_finding(finding: Any) -> str | None:
    evidence = getattr(finding, "evidence", None)
    if isinstance(evidence, dict):
        code = evidence.get("checklist_code")
        if isinstance(code, str) and code:
            return code
    raw = getattr(finding, "code", None)
    if isinstance(raw, str) and raw.startswith("missing_"):
        return raw[len("missing_") :]
    return None


def template_recommendations(
    findings: list[Any],
    *,
    limit: int = 8,
) -> list[RecommendationItem]:
    items: list[RecommendationItem] = []
    seen: set[str] = set()
    for finding in findings:
        code = _code_from_finding(finding)
        if not code or code in seen:
            continue
        tip = _TIPS.get(code)
        if not tip:
            title = getattr(finding, "title", None) or code
            detail = getattr(finding, "detail", None) or (
                f"Address missing checklist point `{code}` on the relevant Shopify template, then re-audit."
            )
        else:
            title, detail = tip
        items.append(
            RecommendationItem(
                title=title,
                detail=detail,
                checklist_code=code,
                priority="high" if getattr(finding, "severity", "") in {"high", "critical"} else "medium",
            )
        )
        seen.add(code)
        if len(items) >= limit:
            break
    if not items:
        items.append(
            RecommendationItem(
                title="No missing checklist points detected",
                detail=(
                    "Engines did not record missing conversion checklist items. "
                    "Re-run after theme changes if you expected gaps."
                ),
                checklist_code=None,
                priority="low",
            )
        )
    return items
