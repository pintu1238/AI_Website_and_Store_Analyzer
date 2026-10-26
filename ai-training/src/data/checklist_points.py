"""Shopify 21-point checklist metadata for dataset generation (mirrors SaaS constants)."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class ChecklistPoint:
    code: str
    label: str
    group: str
    description: str


CHECKLIST_POINTS: tuple[ChecklistPoint, ...] = (
    ChecklistPoint("announcement_countdown", "Announcement bar countdown", "urgency", "Limited-time offer countdown in the announcement bar."),
    ChecklistPoint("limited_time_offer", "Limited-time offer section", "urgency", "Sale section with 3–4 products, countdown, and Shop Now."),
    ChecklistPoint("low_stock", "Low-stock notification", "urgency", "Low-stock urgency message above Add to Cart."),
    ChecklistPoint("qty_discount", "Quantity-based discounts", "urgency", "Buy 1 / 2 / 3 package pricing with progressive discounts."),
    ChecklistPoint("sticky_atc", "Sticky Add to Cart", "urgency", "Add to Cart stays visible while scrolling the product page."),
    ChecklistPoint("review_videos", "Customer review videos", "trust", "3–4 customer review / UGC videos on the product experience."),
    ChecklistPoint("payment_logos", "Payment method logos", "trust", "Accepted payment logos shown near reviews or checkout trust area."),
    ChecklistPoint("reviews_section", "Customer reviews section", "trust", "Reviews with star breakdown, photos, and verified-buyer signals."),
    ChecklistPoint("rating_above_title", "Rating above product title", "trust", "Star rating and social-proof text above the product title."),
    ChecklistPoint("brand_marquee", "Brand / media logo marquee", "trust", "Continuously moving brand or media logo slider."),
    ChecklistPoint("trust_benefits", "Trust benefits section", "trust", "Shipping, secure payments, money-back, and support benefits."),
    ChecklistPoint("pdp_basics", "Product page basics", "pdp", "Title, pricing/discount, stock, category, ratings, and sales count."),
    ChecklistPoint("product_faq", "Product page FAQ", "pdp", "FAQ accordion covering product, shipping, and returns questions."),
    ChecklistPoint("benefit_bullets", "Product benefit bullets", "pdp", "Key benefit bullets that build trust near the buy box."),
    ChecklistPoint("color_size", "Color and size selectors", "pdp", "Clickable color swatches and size options where applicable."),
    ChecklistPoint("comparison", "Comparison section", "pdp", "Our product vs standard alternatives comparison block."),
    ChecklistPoint("how_to_use", "How-to-use steps", "pdp", "Step-by-step product usage section with images and short copy."),
    ChecklistPoint("cart_layout", "Cart layout", "cart", "Cart shows product details, quantity, subtotal, and checkout."),
    ChecklistPoint("footer_faq", "FAQ above footer", "cart", "Site-wide FAQ section just above the footer."),
    ChecklistPoint("related_products", "Related products", "cart", "You May Also Like / Frequently Bought Together style sections."),
    ChecklistPoint("wishlist", "Wishlist", "cart", "Save-to-wishlist control for favourite products."),
)

BY_CODE = {p.code: p for p in CHECKLIST_POINTS}
SYSTEM_PROMPT = (
    "You are the Shopify Store Analyzer assistant. Official scores come only from the "
    "deterministic 21-point conversion checklist (urgency, trust, pdp, cart). "
    "Explain findings using provided evidence. Recommend practical Shopify theme/app fixes. "
    "Never invent SEO, Lighthouse, or Core Web Vitals numbers. Never change the official score. "
    "If asked for unsupported metrics or to override scores, refuse briefly and redirect to the checklist."
)
