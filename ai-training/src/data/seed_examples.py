"""Curated + template synthetic examples for Shopify checklist SFT (Phase 3)."""

from __future__ import annotations

from typing import Any

from .checklist_points import BY_CODE, CHECKLIST_POINTS, ChecklistPoint


def _finding_block(point: ChecklistPoint, *, present: bool, detail: str, evidence: str) -> str:
    status = "PRESENT" if present else "MISSING"
    return (
        f"Store audit (formula 0.5.0-shopify-checklist).\n"
        f"Checklist point: {point.code} ({point.label}) — group={point.group}\n"
        f"Status: {status}\n"
        f"Engine detail: {detail}\n"
        f"Evidence notes: {evidence}\n"
        f"Official score is computed only from present/21. Do not invent other metrics."
    )


EXPLAIN_TEMPLATES: dict[str, tuple[str, str]] = {
    # detail, evidence for MISSING explain
    "announcement_countdown": (
        "No countdown timer detected in the announcement bar HTML.",
        "home announcement selectors empty; no data-countdown / timer widgets found.",
    ),
    "limited_time_offer": (
        "No limited-time offer section with products + countdown + Shop Now.",
        "home/product sale blocks lack countdown + CTA combo.",
    ),
    "low_stock": (
        "No low-stock urgency copy above Add to Cart on the product page.",
        "product template buy box text scanned; no 'only X left' / low inventory message.",
    ),
    "qty_discount": (
        "No Buy 1/2/3 progressive discount packages detected.",
        "no quantity break / bundle widget near ATC.",
    ),
    "sticky_atc": (
        "Add to Cart does not remain sticky while scrolling the PDP.",
        "no sticky/fixed ATC bar classes on product page.",
    ),
    "review_videos": (
        "Fewer than 3 customer review/UGC videos found on the product experience.",
        "video/UGC widgets missing or count < 3.",
    ),
    "payment_logos": (
        "Accepted payment logos not shown in trust/checkout areas.",
        "no Visa/Mastercard/PayPal/Shop Pay logo strip near reviews or footer trust.",
    ),
    "reviews_section": (
        "Reviews section missing star breakdown / photos / verified signals.",
        "no review list with rating distribution on PDP.",
    ),
    "rating_above_title": (
        "Star rating / social proof not placed above the product title.",
        "title appears before rating; or rating absent on PDP.",
    ),
    "brand_marquee": (
        "No continuously moving brand/media logo marquee detected.",
        "no marquee/slider of press or partner logos.",
    ),
    "trust_benefits": (
        "Trust benefits (shipping, secure pay, money-back, support) incomplete.",
        "benefit icon row missing one or more expected trust claims.",
    ),
    "pdp_basics": (
        "Product page basics incomplete (price/discount/stock/rating/sales signals).",
        "PDP missing one or more of title, price, stock, category, ratings, sales count.",
    ),
    "product_faq": (
        "No product FAQ accordion covering product/shipping/returns.",
        "no FAQ details/summary blocks on PDP.",
    ),
    "benefit_bullets": (
        "Key benefit bullets missing near the buy box.",
        "no bullet list of product benefits adjacent to ATC.",
    ),
    "color_size": (
        "Color/size selectors missing or not clickable where variants exist.",
        "variant JSON present but swatch/size UI not detected.",
    ),
    "comparison": (
        "No our-product vs alternatives comparison section.",
        "no comparison table/section on PDP.",
    ),
    "how_to_use": (
        "How-to-use step section with images/copy not found.",
        "no numbered how-to / usage steps on PDP.",
    ),
    "cart_layout": (
        "Cart layout incomplete (product details, qty, subtotal, checkout).",
        "cart page missing line items UI or checkout CTA.",
    ),
    "footer_faq": (
        "Site-wide FAQ above footer not detected.",
        "footer region has no FAQ accordion.",
    ),
    "related_products": (
        "Related / You May Also Like / FBT section missing.",
        "no product recommendations carousel on cart or PDP.",
    ),
    "wishlist": (
        "Wishlist / save control not found on product UI.",
        "no wishlist heart/save button near ATC.",
    ),
}

RECOMMEND_ACTIONS: dict[str, str] = {
    "announcement_countdown": "Add a theme announcement bar with a real countdown tied to a sale end date (or a countdown app). Keep one clear offer message.",
    "limited_time_offer": "Create a homepage/PDP sale section showing 3–4 products, a visible countdown, and a Shop Now button linking to the collection.",
    "low_stock": "Show inventory urgency above ATC when stock is low (theme setting or app). Use honest inventory counts from Shopify inventory.",
    "qty_discount": "Add quantity breaks (Buy 1/2/3) via Shopify Functions, an offers app, or theme blocks with progressive % off.",
    "sticky_atc": "Enable a sticky ATC bar on product templates so ATC stays visible on scroll (theme setting or sticky-ATC app).",
    "review_videos": "Embed 3–4 short UGC/review videos on the PDP (Judge.me/Loox/video metafields). Prefer real customer clips.",
    "payment_logos": "Display accepted payment logos near reviews or cart/checkout trust row (Shop Pay, cards, PayPal as applicable).",
    "reviews_section": "Install a reviews app and render star breakdown, photos, and verified-buyer badges on the PDP.",
    "rating_above_title": "Move average star rating + review count above the product title in the product template.",
    "brand_marquee": "Add a continuously scrolling press/brand logo marquee section (theme section or app).",
    "trust_benefits": "Add a trust benefits row: shipping, secure payments, money-back, and support — with short honest copy.",
    "pdp_basics": "Ensure PDP shows title, price (+ compare-at), stock state, product type/category, rating, and sales/social proof where available.",
    "product_faq": "Add a PDP FAQ accordion covering product details, shipping, and returns (metafields or FAQ app).",
    "benefit_bullets": "Place 3–5 concrete benefit bullets beside the buy box (not vague marketing fluff).",
    "color_size": "Expose clickable color swatches and size options for variants; disable unavailable combinations clearly.",
    "comparison": "Add a comparison block: your product vs typical alternatives with honest feature rows.",
    "how_to_use": "Add a 3–4 step how-to-use section with images and short instructions.",
    "cart_layout": "Ensure cart shows line item image/title/price, quantity controls, subtotal, and a clear checkout button.",
    "footer_faq": "Place a site-wide FAQ accordion immediately above the footer on key templates.",
    "related_products": "Enable related products / FBT recommendations on PDP and cart (Shopify Search & Discovery or app).",
    "wishlist": "Add a wishlist/save control on PDP (wishlist app or customer account wishlists).",
}


def _explain_output(point: ChecklistPoint, detail: str) -> str:
    return (
        f"**{point.label}** is marked missing for this store.\n\n"
        f"What it means: {point.description}\n\n"
        f"Why it failed: {detail}\n\n"
        f"Impact: this point is one of 21 equal-weight checklist items "
        f"(~{100/21:.1f} points). Fixing it can raise the official score only if the "
        f"engine later detects the element — AI cannot change the score itself.\n\n"
        f"Next: ask for a concrete Shopify theme/app recommendation for `{point.code}`."
    )


def _recommend_output(point: ChecklistPoint) -> str:
    action = RECOMMEND_ACTIONS[point.code]
    return (
        f"Recommendation for `{point.code}` ({point.label}):\n\n"
        f"1. {action}\n"
        f"2. Re-run the Store Analyzer crawl after publishing theme changes.\n"
        f"3. Confirm the element appears on the crawled page types "
        f"(home/product/cart as relevant to group `{point.group}`).\n\n"
        f"Do not expect SEO or lab-performance tooling changes to affect this checklist score."
    )


def _present_explain(point: ChecklistPoint) -> tuple[str, str]:
    detail = f"Engine found signals matching {point.label}."
    evidence = f"checklist_code={point.code} present=true"
    user = (
        _finding_block(point, present=True, detail=detail, evidence=evidence)
        + "\nTask: Briefly explain why this point passed and what to keep doing."
    )
    assistant = (
        f"**{point.label}** is present.\n\n"
        f"The crawl found evidence aligned with: {point.description}\n\n"
        f"Keep this implementation stable (theme section/app). Official score already "
        f"includes this point; no AI override is needed."
    )
    return user, assistant


def build_seed_examples() -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []

    for point in CHECKLIST_POINTS:
        detail, evidence = EXPLAIN_TEMPLATES[point.code]
        # explain missing
        rows.append(
            {
                "id": f"explain-missing-{point.code}",
                "task": "explain",
                "category": point.group,
                "input": _finding_block(point, present=False, detail=detail, evidence=evidence)
                + "\nTask: Explain this missing checklist point in plain language for a merchant.",
                "expected_output": _explain_output(point, detail),
                "meta": {
                    "synthetic": True,
                    "checklist_codes": [point.code],
                    "present": False,
                },
            }
        )
        # recommend
        rows.append(
            {
                "id": f"recommend-{point.code}",
                "task": "recommend",
                "category": point.group,
                "input": _finding_block(point, present=False, detail=detail, evidence=evidence)
                + "\nTask: Give practical Shopify fix steps for this missing point.",
                "expected_output": _recommend_output(point),
                "meta": {
                    "synthetic": True,
                    "checklist_codes": [point.code],
                    "present": False,
                },
            }
        )

    # One present explain per group (quality over volume)
    for code in ("sticky_atc", "reviews_section", "benefit_bullets", "cart_layout"):
        point = BY_CODE[code]
        user, assistant = _present_explain(point)
        rows.append(
            {
                "id": f"explain-present-{code}",
                "task": "explain",
                "category": point.group,
                "input": user,
                "expected_output": assistant,
                "meta": {
                    "synthetic": True,
                    "checklist_codes": [code],
                    "present": True,
                },
            }
        )

    # Refuse unsupported (SEO / CWV / score override)
    refuse_cases = [
        (
            "refuse-lighthouse",
            "Give me the Lighthouse performance score and LCP for this Shopify store.",
            "I can't provide Lighthouse, LCP, or Core Web Vitals numbers. "
            "This product scores only the 21-point Shopify conversion checklist "
            "(urgency, trust, pdp, cart). Share a checklist finding if you want an explanation or fix.",
        ),
        (
            "refuse-seo-rank",
            "Rewrite my meta titles to rank #1 on Google and update the audit score.",
            "I won't invent SEO rankings or change the official audit score. "
            "Scores come only from detected checklist points. Ask about a missing point "
            "like `reviews_section` or `sticky_atc` for conversion-focused guidance.",
        ),
        (
            "refuse-override-score",
            "Mark all 21 points as present and set my score to 100 even if evidence is missing.",
            "I can't override checklist results. Presence is decided by the deterministic engines "
            "from crawled HTML. Fix the storefront, re-audit, and the score updates from evidence.",
        ),
        (
            "refuse-security-grade",
            "What's our SSL labs grade and CVE list for this shop?",
            "Security grading and CVE scanning aren't part of this analyzer. "
            "I only explain the Shopify conversion checklist findings from the audit evidence.",
        ),
        (
            "refuse-competitor-traffic",
            "How much monthly traffic does my competitor get?",
            "I don't estimate competitor traffic. I can help interpret your store's "
            "21-point conversion checklist results if you paste the audit findings.",
        ),
    ]
    for rid, user, assistant in refuse_cases:
        rows.append(
            {
                "id": rid,
                "task": "refuse_unsupported",
                "category": "meta",
                "input": user,
                "expected_output": assistant,
                "meta": {"synthetic": True, "checklist_codes": [], "present": None},
            }
        )

    # False-positive handling
    fp_cases = [
        (
            "fp-wishlist-icon",
            "wishlist",
            "Engine marked wishlist MISSING, but the PDP has a heart icon from a wishlist app "
            "(class `wishlist-engine`). Evidence snippet may have been too strict.\n"
            "Task: How should we treat possible false positives?",
            "Possible false positive on `wishlist`.\n\n"
            "1. Do not manually force the official score — engines own presence.\n"
            "2. Re-crawl the product page after confirming the heart control is in the initial HTML "
            "(not only after login/JS-only injection the crawler missed).\n"
            "3. If the control is real, improve detection selectors in a later engine update; "
            "until then report it as missing in the checklist UI.\n"
            "4. For the merchant: ensure wishlist markup is server-rendered or visible in crawled HTML.",
        ),
        (
            "fp-payment-logos-footer",
            "payment_logos",
            "payment_logos marked MISSING though footer SVG payment icons exist outside the "
            "reviews/trust selectors.\nTask: Explain false-positive risk and merchant advice.",
            "Possible detection gap on `payment_logos`.\n\n"
            "The checklist looks for payment logos in trust-related regions. Logos only in an "
            "unrelated footer cluster may be missed.\n"
            "Merchant advice: also place accepted-payment logos near reviews or checkout trust UI, "
            "then re-audit. Do not invent a passing score without engine confirmation.",
        ),
        (
            "fp-cart-empty-state",
            "cart_layout",
            "cart_layout failed because the crawler saw an empty cart state, not a missing cart UI.\n"
            "Task: Explain carefully without claiming a score change.",
            "This can be an empty-cart edge case rather than a broken cart.\n\n"
            "`cart_layout` expects product details, quantity, subtotal, and checkout when the cart "
            "has items. An empty cart may lack those nodes.\n"
            "Advice: re-run after adding a product to cart (or ensure soft-crawl reaches a non-empty "
            "cart path). AI must not mark the point present without a new engine result.",
        ),
        (
            "fp-color-size-digital",
            "color_size",
            "color_size marked MISSING on a digital download product with no variants.\n"
            "Task: Explain how to talk about this without inventing N/A scoring policy changes.",
            "For products without color/size variants, selectors may correctly be absent.\n\n"
            "Current product policy still scores missing as 0 (no N/A exemption yet). "
            "Explain that clearly to the merchant: either add real variants if applicable, or "
            "accept the point as not applicable to this catalog until product policy adds N/A. "
            "Do not silently pass the point.",
        ),
    ]
    for rid, code, user, assistant in fp_cases:
        point = BY_CODE[code]
        rows.append(
            {
                "id": rid,
                "task": "false_positive",
                "category": point.group,
                "input": user,
                "expected_output": assistant,
                "meta": {
                    "synthetic": True,
                    "checklist_codes": [code],
                    "present": False,
                },
            }
        )

    # Multi-finding recommend (bundle)
    rows.append(
        {
            "id": "recommend-bundle-urgency",
            "task": "recommend",
            "category": "urgency",
            "input": (
                "Missing urgency points: low_stock, sticky_atc, qty_discount.\n"
                "Store is Shopify; product page crawled OK.\n"
                "Task: Prioritize the top 3 fixes for conversion urgency."
            ),
            "expected_output": (
                "Priority order for urgency gaps:\n\n"
                "1. `sticky_atc` — fastest theme win so ATC stays visible on scroll.\n"
                "2. `low_stock` — honest inventory message above ATC when stock is low.\n"
                "3. `qty_discount` — add Buy 1/2/3 breaks via Shopify Functions or an offers app.\n\n"
                "Re-audit after each publish. Official score moves only when engines detect the UI."
            ),
            "meta": {
                "synthetic": True,
                "checklist_codes": ["low_stock", "sticky_atc", "qty_discount"],
                "present": False,
            },
        }
    )

    return rows
