# Day 3 — Soundwave View Template (handoff plan)

> **For agentic workers:** Implement this plan task-by-task. Checkboxes (`- [ ]`) track progress. Do **not** redesign Pulse unless a Soundwave deep-link bug requires a tiny shared fix.

**Goal:** Replace the Soundwave Day-1 stub with a full **multipage** earbuds/electronics demo that covers all **18 T2 checklist sections**, matches Pulse quality bar, and deep-links correctly from `/view-store/{code}`.

**Architecture:** Static HTML under `frontend/public/view-templates/soundwave/` (same pattern as Pulse). Shared `_shared/{base,sections,scroll}`; niche CSS in `soundwave.css`. Catalog maps each T2 code → Soundwave page path + `#vs-{code}` hash (optional `path` override like Pulse).

**Tech Stack:** Static HTML/CSS/JS · Next.js public assets · existing View Store iframe (`embedSrcForLink`)

**Spec / parent plan:** `docs/superpowers/plans/2026-11-20-view-store-html-templates.md` (Day 3 section + coverage matrix)

**Reference polish (Pulse — copy patterns, not brand):** `frontend/public/view-templates/pulse/`  
Corepulse multipage UX inspiration: Home / Shop / Product / Cart (nav), but Soundwave niche = earbuds.

---

## Global constraints

1. Section DOM ids **must** be exactly `id="vs-{code}"` (example: `id="vs-brand_marquee"`). Hash always `#vs-{code}`.
2. Every T2 code Soundwave owns must appear in **some** Soundwave HTML page (home / product / cart as appropriate).
3. Catalog: if multipage, set `path` per placement in `frontend/src/data/viewStores/catalog.ts` (see Pulse `PULSE.home|product|cart` pattern). Default path alone is **not** enough for PDP/cart-only codes.
4. Max 3 templates shown per code — catalog already lists Soundwave where required; only update Soundwave `path`/`where` text.
5. Visual: **not** gold-on-noir Pulse clone; not purple-on-white AI default. Distinct **tech / audio** look (electric cyan / graphite / neon accent OK if restrained).
6. Mobile: no horizontal overflow at ~390px iframe width.
7. Commit **only if user asks**.
8. Do not delete/break Pulse multipage or payment SVGs.

---

## Context for the next agent (read first)

### What Day 2 Pulse already shipped

| Area | Location |
|---|---|
| Multipage site | `pulse/index.html` home, `shop.html`, `best-sellers.html`, `offers.html`, `contact.html`, `product.html`, `cart.html` |
| Niche CSS | `pulse/pulse.css` |
| Helpers | `pulse/site.js` (countdown + PDP gallery) |
| Payment icons | `pulse/payments/*.svg` (10 logos) |
| Catalog paths | `PULSE` + `path:` overrides in `catalog.ts` |
| Deep-link scroll | `view-templates/_shared/scroll.js` |

### Current Soundwave state

- Stub only: `frontend/public/view-templates/soundwave/index.html` (placeholder labels, single page).
- No `soundwave.css` yet.
- Catalog still points all Soundwave codes to `/view-templates/soundwave/index.html`.

### T2 Soundwave — required 18 codes

```
announcement_countdown
limited_time_offer
sticky_atc
review_videos
reviews_section
photo_reviews
rating_above_title
brand_marquee
trust_benefits
pdp_basics
product_faq
benefit_bullets
color_size
comparison
footer_faq
related_products
wishlist
express_pay
```

**Soundwave-only / unique vs Pulse (must nail these):** `brand_marquee`, `wishlist`, `color_size`, `express_pay`, `photo_reviews`.

---

## Recommended page split (mirror Pulse)

| Page | Path | Put these `#vs-*` here |
|---|---|---|
| Home | `soundwave/index.html` | `announcement_countdown`, `limited_time_offer`, `brand_marquee`, `trust_benefits`, `review_videos`, `footer_faq` (+ chrome) |
| Product | `soundwave/product.html` | `pdp_basics`, `rating_above_title`, `benefit_bullets`, `color_size`, `wishlist`, `sticky_atc`, `reviews_section`, `photo_reviews`, `product_faq`, `comparison`, `related_products` |
| Cart | `soundwave/cart.html` | `express_pay` (+ optional related); cart chrome |
| Shop (optional but preferred) | `soundwave/shop.html` | collection grid linking to product (no required checklist id unless useful) |

Nav like a real store: **Home · Shop · Product (via cards) · Cart**, plus wishlist icon in header.

Update catalog with something like:

```ts
const SOUNDWAVE = {
  home: "/view-templates/soundwave/index.html",
  product: "/view-templates/soundwave/product.html",
  cart: "/view-templates/soundwave/cart.html",
} as const;
```

Then for each Soundwave placement, set `path: SOUNDWAVE.home|product|cart` to match where the id lives.

---

## Visual direction (Soundwave)

- Niche: wireless earbuds / audio gear.
- Fonts: pick a distinct pair (e.g. display + clean sans) — **not** Cormorant/Outfit (Pulse).
- Colors: CSS variables on `body[data-vs-template="soundwave"]` in `soundwave.css`.
- Homepage: product-grid energy, tech marquee of brand logos.
- PDP: gallery thumbs + `‹ ›` under main image (same UX as Pulse PDP).
- Marketing section heads: center-aligned (`.vs-section--center` pattern from Pulse).
- Footer: Quick links + email signup + payment logos row (reuse Pulse SVGs via relative `../pulse/payments/` **or** copy into `soundwave/payments/` — prefer copy if isolation is cleaner).

---

## Tasks

### Task 3.1 — Niche shell + multipage chrome

**Files:**
- Create: `frontend/public/view-templates/soundwave/soundwave.css`
- Create: `frontend/public/view-templates/soundwave/site.js` (countdown; gallery; wishlist toggle optional)
- Replace/extend: `soundwave/index.html`
- Create: `soundwave/product.html`, `soundwave/cart.html`, optionally `shop.html`

- [ ] **Step 1:** Define CSS variables + body background in `soundwave.css`; import shared CSS from pages.
- [ ] **Step 2:** Build shared header/footer chrome (nav links between pages).
- [ ] **Step 3:** Announcement bar with live countdown (`data-vs-countdown` + `site.js`, same pattern as Pulse).
- [ ] **Step 4:** Wire `../_shared/scroll.js` + `./site.js` on every page.

**Done when:** Home loads at `/view-templates/soundwave/index.html` with distinct theme and working nav.

---

### Task 3.2 — Home sections (T2 homepage codes)

**Files:** `soundwave/index.html`, `soundwave.css`

- [ ] **Step 1:** `#vs-announcement_countdown` (already in chrome).
- [ ] **Step 2:** `#vs-limited_time_offer` — product deal cards → link to `product.html`.
- [ ] **Step 3:** `#vs-brand_marquee` — CSS-only infinite logo strip (brands / audio labels).
- [ ] **Step 4:** `#vs-trust_benefits` — icons + short subtext, centered head.
- [ ] **Step 5:** `#vs-review_videos` — 3–4 video cards + centered **Shop now** CTA to product.
- [ ] **Step 6:** `#vs-footer_faq` — accordion FAQ above footer.
- [ ] **Step 7:** Footer: quick links + subscribe + payment icons.

**Done when:** All home ids present; sections look centered where appropriate.

---

### Task 3.3 — Product page (PDP + unique T2 controls)

**Files:** `soundwave/product.html`, `soundwave.css`, `site.js`

- [ ] **Step 1:** `#vs-pdp_basics` buy box: title, price, stock, media.
- [ ] **Step 2:** Image gallery under main box with thumbs + `‹ ›` (Pulse pattern).
- [ ] **Step 3:** `#vs-rating_above_title` above product name.
- [ ] **Step 4:** `#vs-benefit_bullets`.
- [ ] **Step 5:** `#vs-color_size` — color swatches + size chips (interactive selected state).
- [ ] **Step 6:** `#vs-wishlist` — heart control (header + buy box); toggle `aria-pressed` / class.
- [ ] **Step 7:** `#vs-sticky_atc` fixed/sticky bottom bar.
- [ ] **Step 8:** `#vs-reviews_section` + `#vs-photo_reviews` (photo grid distinct from text reviews).
- [ ] **Step 9:** `#vs-product_faq`, `#vs-comparison`, `#vs-related_products`.

**Done when:** All PDP ids exist; color/size/wishlist visibly interactive.

---

### Task 3.4 — Cart + express pay

**Files:** `soundwave/cart.html`

- [ ] **Step 1:** Cart table/lines (can be demo static).
- [ ] **Step 2:** `#vs-express_pay` — Shop Pay / GPay / Apple Pay style buttons (demo; no real checkout).
- [ ] **Step 3:** Optional related strip if space; payment logos OK in footer.

**Done when:** `/view-templates/soundwave/cart.html#vs-express_pay` scrolls/highlights.

---

### Task 3.5 — Catalog path updates

**Files:** `frontend/src/data/viewStores/catalog.ts`

- [ ] **Step 1:** Add `SOUNDWAVE` path constants.
- [ ] **Step 2:** For every placement with `templateId: "soundwave"`, set `path` to the page that contains that `#vs-{code}`.
- [ ] **Step 3:** Refresh `where` strings to say Home / Product / Cart clearly.
- [ ] **Step 4:** Run `node frontend/scripts/assert-view-store-coverage.mjs` — must PASS.

**Done when:** Coverage assert PASS; sample `embedSrcForLink` for `brand_marquee` / `wishlist` / `express_pay` point at correct HTML files.

---

### Task 3.6 — Verification (required before claiming done)

- [ ] **Step 1:** Id audit — collect all `id="vs-…"` across `soundwave/*.html` and confirm **all 18** T2 codes exist exactly once (or once primary location).
- [ ] **Step 2:** Browser checks (dev server):
  - `/view-store/brand_marquee?template=soundwave`
  - `/view-store/wishlist?template=soundwave`
  - `/view-store/color_size?template=soundwave`
  - `/view-store/express_pay?template=soundwave`
  - `/view-store/photo_reviews?template=soundwave`
  - `/view-store/announcement_countdown?template=soundwave`
- [ ] **Step 3:** Confirm iframe scrolls to section + `.is-target` highlight briefly.
- [ ] **Step 4:** Mobile width ~390px — no overflow on home + product.
- [ ] **Step 5:** Do **not** commit unless user asks.

**Day 3 done when:** All 18 Soundwave ids present, catalog paths correct, and the five unique deep-links above work.

---

## Suggested agent prompt (paste to next agent)

```text
Implement Day 3 Soundwave from this plan only:
docs/superpowers/plans/2026-11-20-day3-soundwave.md

Follow Pulse multipage + catalog `path` patterns in frontend/public/view-templates/pulse/
and catalog.ts — but use a distinct earbuds/tech visual system (not Pulse gold-noir).

Deliverable: full 18 T2 sections, multipage Soundwave, catalog paths updated,
assert-view-store-coverage PASS, deep-links verified for brand_marquee, wishlist,
color_size, express_pay, photo_reviews.

Do not redesign Pulse. Commit only if I ask.
```

---

## Out of scope for Day 3

- IronFit / Aura / Checkout full builds (Days 4–6)
- Shopify `/store-embed` removal (Day 9)
- Pulse further polish (separate request)
- Real payments / real cart persistence
