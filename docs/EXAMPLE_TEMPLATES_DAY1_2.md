# Example templates — Day 1 & Day 2

## Day 1 — data model
- Catalog: `frontend/src/data/exampleTemplates/`
- All **23** checklist codes registered with **placement rules**
- Schema: `code → { label, group, placement, templates[] }`
- Seed: `announcement_countdown` → 1 bold live template

## Day 2 — UI shell
- `ExampleButton` + `ExampleModal`
- Wired on:
  - Recommendations (expand row → Example)
  - Top findings (expand row → Example)
  - Category conversion checklist (every row)
  - Category missing findings

## Button states
- **Example** (black/lime) — templates ready
- **Example · soon** — code registered, mocks Day 3+

## Preview
- `/dev/templates/announcement-countdown`
- Or open Urgency checklist → Announcement Bar Countdown → Example

## Day 3–4 — Urgency complete (25 templates)
| Code | Styles |
|------|--------|
| announcement_countdown | bold, minimal, luxury, mobile, app |
| limited_time_offer | bold, minimal, luxury, mobile, app |
| low_stock | bold, minimal, luxury, mobile, app |
| qty_discount | bold, minimal, luxury, mobile, app |
| sticky_atc | bold, minimal, luxury, mobile, app |

Open any Urgency checklist row → **Example** → switch style chips in the modal.

## Day 5–6 — Trust complete (35 templates)
| Code | Notes |
|------|--------|
| review_videos | UGC video rows |
| payment_logos | Near ATC / wallets |
| reviews_section | Stars + verified |
| photo_reviews | Customer photos |
| rating_above_title | Stars above title |
| brand_marquee | **Deep page section ~5** (not header) |
| trust_benefits | Shipping / pay / returns / support |

Open **Trust** category → any row → **Example**.

## Day 7–8 — PDP complete (30 templates)
| Code | Styles |
|------|--------|
| pdp_basics | bold · minimal · luxury · mobile · app |
| product_faq | 5 |
| benefit_bullets | 5 |
| color_size | 5 |
| comparison | 5 |
| how_to_use | 5 |

**Running total:** 25 + 35 + 30 = **90 / 115** (Cart left for Day 9–10).

Open **Product page** category → **Example**.

## Day 9–10 — Site & cart complete (25 templates)
| Code | Styles |
|------|--------|
| cart_layout | bold · minimal · luxury · mobile · app |
| footer_faq | 5 |
| related_products | 5 |
| wishlist | 5 |
| express_pay | 5 |

**Running total:** 25 + 35 + 30 + 25 = **115 / 115** ✓

Open **Site & Cart** → **Example**.

## Day 11 — Wire everywhere
Example button live on all audit surfaces (present + missing):
- Overview → Recommendations
- Overview → Top findings
- Category → Conversion checklist (every row)
- Category → Missing findings

Catalog smoke: `getExampleCatalogStats()` → 23 codes × 5 styles = **115**.

Gallery: `/dev/templates`

## Day 12 — Polish + QA
- Modal: focus trap, Escape, ArrowLeft/Right styles, restore focus
- Style chips: Bold / Minimal / Luxury / Mobile / App (short labels, 40px hit)
- Copy: **Where** · detail · **Why it converts** · **What you see**
- Placement `why` on all 23 codes
- Empty “soon” path only if a code somehow has 0 templates
- Legacy `/dev/templates/announcement-countdown` → redirects to gallery
