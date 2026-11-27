# Example templates — uniqueness rule

Mock layouts for the **23 checklist codes** (5 visual styles each → **115** templates). Used from audit checklist rows via **Example** (`components/examples/ExampleButton.tsx`).

**Catalog:** `frontend/src/data/exampleTemplates/`  
**Gallery:** `/dev/templates` (signed in) · `/dev-preview/all-templates` (public preview)

---

## Reference stores (inspiration only — never copy-paste)

- **Primary:** https://y9yn6k-me.myshopify.com/ (COREPULSE)
- **Secondary:** https://6cr3ph-it.myshopify.com/ (AURAFLOW — theme preview)

Invent **original** premium layouts. Do not clone sections 1:1.

---

## Design language (from refs)

- Announcement: lightning + limited stock + live countdown + shop CTA
- Gold / ochre accents (`#c9a84b`) on charcoal; lime conversion CTAs (`#c4f542`)
- Warm cream surfaces, serif headlines for editorial moments
- Deals carousels; Watch & Shop UGC
- Guaranteed Safe Checkout + payment marks
- Icon benefit rows; bundle / qty offers
- Dark premium product mosaics (Auraflow vibe)

---

## Uniqueness rule (non-negotiable)

Each of the 5 style chips must be a **different composition**, not a recolor:

| Chip | Must feel like |
|------|----------------|
| Bold | High-contrast conversion block |
| Minimal | Quiet / hairline / low chrome |
| Luxury | Editorial / serif / gold |
| Mobile | Phone frame + thumb patterns |
| App | Native card / chips / stacked IA |

If removing color still looks identical → fail. Rewrite.

---

## Checklist groups (SaaS UI — 9 overview groups)

Templates are keyed by **checklist code**; codes roll up to these groups (see `shopifyChecklist.ts`):

| Group key | Points | Former “day” bucket |
|-----------|--------|---------------------|
| `sale_urgency` | 2 | Urgency |
| `stock_pressure` | 2 | Urgency |
| `buy_bar` | 1 | Urgency |
| `social_proof` | 4 | Trust |
| `brand_trust` | 3 | Trust |
| `product_clarity` | 3 | PDP |
| `product_education` | 3 | PDP |
| `discovery` | 2 | Site & cart |
| `checkout_ease` | 3 | Site & cart |

**Status:** All **23 × 5 = 115** templates implemented with unique compositions.

---

## Quick preview URLs

- First urgency mocks: `/dev-preview/urgency-first-two`
- Full catalog: `/dev-preview/all-templates`