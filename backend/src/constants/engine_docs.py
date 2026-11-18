"""Human-readable scoring notes for Shopify checklist category reports."""

CATEGORY_HOW_SCORED: dict[str, str] = {
    "sale_urgency": (
        "Equal-weight checklist (2 of 23 points). Present = full marks for "
        "announcement countdown and limited-time offer block. Absent = 0."
    ),
    "stock_pressure": (
        "Equal-weight checklist (2 of 23 points). Present = full marks for "
        "low-stock notice and quantity discounts (Buy 1/2/3). Absent = 0."
    ),
    "buy_bar": (
        "Equal-weight checklist (1 of 23 points). Present = full marks for "
        "sticky Add to Cart. Absent = 0."
    ),
    "social_proof": (
        "Equal-weight checklist (4 of 23 points). Present = full marks for "
        "review videos, reviews section, photo reviews, and rating above title. "
        "Absent = 0."
    ),
    "brand_trust": (
        "Equal-weight checklist (3 of 23 points). Present = full marks for "
        "payment logos, brand/media marquee, and trust benefits. Absent = 0."
    ),
    "product_clarity": (
        "Equal-weight checklist (3 of 23 points). Present = full marks for "
        "PDP basics, benefit bullets, and color/size selectors. Absent = 0."
    ),
    "product_education": (
        "Equal-weight checklist (3 of 23 points). Present = full marks for "
        "product FAQ, comparison section, and how-to-use steps. Absent = 0."
    ),
    "discovery": (
        "Equal-weight checklist (2 of 23 points). Present = full marks for "
        "related products and wishlist. Absent = 0."
    ),
    "checkout_ease": (
        "Equal-weight checklist (3 of 23 points). Present = full marks for "
        "cart layout, FAQ above footer, and express pay wallets "
        "(Shop Pay / Apple Pay / Google Pay / PayPal). Absent = 0. "
        "Overall store score = (present / 23) × 100."
    ),
}
