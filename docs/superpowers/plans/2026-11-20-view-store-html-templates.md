# View Store HTML Templates — 10-Day Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace live Shopify View Store embeds with 5 self-hosted HTML/CSS demo templates that together cover all 23 checklist points, each point present in at least 3 of 5 templates, with in-app scroll-to-section on View Store click.

**Architecture:** Static HTML templates under `frontend/public/view-templates/{id}/` (shared CSS + per-template pages). A TypeScript catalog maps each checklist `code` → up to 3 template links with `#vs-{code}` hashes. `/view-store/[code]` embeds the matching template via same-origin iframe and scrolls to the section. Live Shopify `/store-embed` proxy is removed after cutover.

**Tech Stack:** Next.js (App Router), TypeScript, static HTML/CSS (+ minimal vanilla JS for countdown/accordion), existing `FindingActions` / `ViewStoreButton` UI.

**Spec:** Coverage matrix + rules in this plan (approved chat design 2026-11-20). Checklist source: `frontend/src/constants/shopifyChecklist.ts` (23 codes).

## Global Constraints

- Exactly **5 templates**: `pulse`, `soundwave`, `ironfit`, `aura`, `checkout`.
- All **23** checklist codes must appear in **≥ 3** templates.
- Section DOM id convention: `id="vs-{code}"` (example: `id="vs-wishlist"`). Hash: `#vs-{code}`.
- View Store stays **in-app** (no new browser tab to external Shopify).
- **Example** button (React mocks) stays unchanged; View Store is separate full-page context.
- Max tabs shown per code: **3** (the templates that contain that point).
- If a code somehow has zero templates (should not happen after Day 2), hide View Store button.
- Visual direction: distinct niches (not purple-on-white AI defaults); reuse COREPULSE/AURAFLOW inspiration where noted, but original HTML — no Shopify dependency.
- Mobile-usable preview width inside `/view-store` iframe.

---

## File map (create / replace)

| Path | Responsibility |
|---|---|
| `frontend/public/view-templates/_shared/base.css` | Shared tokens, layout, section highlight |
| `frontend/public/view-templates/_shared/sections.css` | Shared section patterns (FAQ, marquee, ATC…) |
| `frontend/public/view-templates/_shared/scroll.js` | Hash scroll + temporary highlight |
| `frontend/public/view-templates/pulse/index.html` | T1 Pulse Nutrition |
| `frontend/public/view-templates/soundwave/index.html` | T2 Soundwave |
| `frontend/public/view-templates/ironfit/index.html` | T3 IronFit |
| `frontend/public/view-templates/aura/index.html` | T4 Aura Home |
| `frontend/public/view-templates/checkout/index.html` | T5 Checkout Lab |
| `frontend/src/data/viewStores/types.ts` | Template link types (replace Shopify store types) |
| `frontend/src/data/viewStores/templates.ts` | Template meta (id, name, niche) |
| `frontend/src/data/viewStores/catalog.ts` | code → template placements (≥3 each) |
| `frontend/src/data/viewStores/coverage.test.ts` or script | Assert each code ≥ 3 templates |
| `frontend/src/app/(app)/view-store/[code]/ViewStoreClient.tsx` | Tabs + iframe to `/view-templates/...` |
| `frontend/src/app/store-embed/**` | **Delete** after cutover (Day 9) |

---

## Approved coverage matrix (each code ≥ 3)

Templates: **T1 Pulse · T2 Soundwave · T3 IronFit · T4 Aura · T5 Checkout**

### Urgency

| Code | T1 | T2 | T3 | T4 | T5 | ≥3 |
|---|---|---|---|---|---|---|
| `announcement_countdown` | ● | ● | ● | ● | — | 4 |
| `limited_time_offer` | ● | ● | — | ● | — | 3 |
| `low_stock` | ● | — | ● | — | ● | 3 |
| `qty_discount` | ● | — | ● | — | ● | 3 |
| `sticky_atc` | ● | ● | ● | — | — | 3 |

### Trust

| Code | T1 | T2 | T3 | T4 | T5 | ≥3 |
|---|---|---|---|---|---|---|
| `review_videos` | ● | ● | — | ● | — | 3 |
| `payment_logos` | ● | — | ● | — | ● | 3 |
| `reviews_section` | ● | ● | ● | — | — | 3 |
| `photo_reviews` | — | ● | ● | ● | — | 3 |
| `rating_above_title` | ● | ● | ● | — | — | 3 |
| `brand_marquee` | — | ● | — | ● | ● | 3 |
| `trust_benefits` | ● | ● | — | ● | — | 3 |

### PDP

| Code | T1 | T2 | T3 | T4 | T5 | ≥3 |
|---|---|---|---|---|---|---|
| `pdp_basics` | ● | ● | ● | — | — | 3 |
| `product_faq` | ● | ● | — | ● | — | 3 |
| `benefit_bullets` | ● | ● | ● | — | — | 3 |
| `color_size` | — | ● | ● | ● | — | 3 |
| `comparison` | ● | ● | — | ● | — | 3 |
| `how_to_use` | ● | — | ● | ● | — | 3 |

### Cart

| Code | T1 | T2 | T3 | T4 | T5 | ≥3 |
|---|---|---|---|---|---|---|
| `cart_layout` | ● | — | ● | — | ● | 3 |
| `footer_faq` | ● | ● | — | ● | — | 3 |
| `related_products` | ● | ● | — | — | ● | 3 |
| `wishlist` | — | ● | ● | ● | — | 3 |
| `express_pay` | — | ● | — | ● | ● | 3 |

### Per-template point lists (build checklist)

**T1 Pulse (18):** countdown, LTO, low_stock, qty_discount, sticky_atc, review_videos, payment_logos, reviews_section, rating_above_title, trust_benefits, pdp_basics, product_faq, benefit_bullets, comparison, how_to_use, cart_layout, footer_faq, related_products

**T2 Soundwave (18):** countdown, LTO, sticky_atc, review_videos, reviews_section, photo_reviews, rating_above_title, brand_marquee, trust_benefits, pdp_basics, product_faq, benefit_bullets, color_size, comparison, footer_faq, related_products, wishlist, express_pay

**T3 IronFit (15):** countdown, low_stock, qty_discount, sticky_atc, payment_logos, reviews_section, photo_reviews, rating_above_title, pdp_basics, benefit_bullets, color_size, how_to_use, cart_layout, wishlist

**T4 Aura (14):** countdown, LTO, review_videos, photo_reviews, brand_marquee, trust_benefits, product_faq, color_size, comparison, how_to_use, footer_faq, wishlist, express_pay *(+ ensure visual homepage density)*

**T5 Checkout (11):** low_stock, qty_discount, payment_logos, brand_marquee, cart_layout, related_products, express_pay *(page is cart-first with a compact PDP strip for low_stock/qty)*

---

## Day 1 — Foundations & catalog contract

**Outcome:** Shared CSS/JS shell + TypeScript catalog types + coverage unit test; no Shopify dependence in the new catalog API.

### Task 1.1: Shared template assets

**Files:**
- Create: `frontend/public/view-templates/_shared/base.css`
- Create: `frontend/public/view-templates/_shared/sections.css`
- Create: `frontend/public/view-templates/_shared/scroll.js`

- [x] **Step 1:** Add CSS variables (colors, fonts, spacing) in `base.css` — page shell, header, footer, `.vs-section`, `.vs-section.is-target` highlight.
- [x] **Step 2:** Add reusable section classes in `sections.css` (announcement, product card grid, FAQ accordion, marquee track, ATC bar, cart table, payment row).
- [x] **Step 3:** Implement `scroll.js`: on load, `document.querySelector(location.hash)` or `[id="vs-…"]`, `scrollIntoView`, add `.is-target` for 2.5s.
- [x] **Step 4:** Open a throwaway `pulse/index.html` stub with one `#vs-announcement_countdown` and verify scroll in browser.
- [ ] **Step 5:** Commit `chore: add view-template shared shell` (pending user request)

### Task 1.2: Catalog types + template meta + coverage assert

**Files:**
- Replace: `frontend/src/data/viewStores/types.ts`
- Create: `frontend/src/data/viewStores/templates.ts`
- Rewrite: `frontend/src/data/viewStores/catalog.ts` (new HTML mapping; keep old Shopify mapping behind comment or delete after Day 9)
- Create: `frontend/scripts/assert-view-store-coverage.mjs` (or vitest/jest if project already has it)

**Interfaces:**
```ts
export type ViewTemplateId = "pulse" | "soundwave" | "ironfit" | "aura" | "checkout";

export type ViewStoreLink = {
  id: string;
  templateId: ViewTemplateId;
  templateName: string;
  where: string;
  /** Public path e.g. /view-templates/pulse/index.html */
  path: string;
  hash: `#vs-${string}`; // always #vs-{code}
};

export type ViewStoreEntry = {
  code: string;
  label: string;
  links: ViewStoreLink[]; // 3..VIEW_STORE_MAX
};

export const VIEW_STORE_MAX = 3;
```

- [x] **Step 1:** Define `ViewTemplateId`, `VIEW_TEMPLATES` meta (`id`, `name`, `niche`).
- [x] **Step 2:** Encode full matrix into `LINKS` / `PLACEMENTS` so every checklist code has ≥3 links.
- [x] **Step 3:** `embedSrcForLink(link)` → `${link.path}${link.hash}`.
- [x] **Step 4:** Script: for each of 23 codes, `assert(links.length >= 3)`.
- [x] **Step 5:** Run script — Expected: PASS.
- [ ] **Step 6:** Commit `feat: view-store catalog maps all 23 codes to ≥3 HTML templates` (pending user request)

### Task 1.3: View Store UI reads new catalog

**Files:**
- Modify: `frontend/src/app/(app)/view-store/[code]/ViewStoreClient.tsx`
- Modify: `frontend/src/data/viewStores/index.ts`
- Modify: `frontend/src/components/examples/ViewStoreButton.tsx` (if needed)

- [x] **Step 1:** Point iframe `src` to `/view-templates/{id}/index.html#vs-{code}` (same-origin; no `/store-embed`).
- [x] **Step 2:** Tabs = `entry.links` (template names), max 3.
- [x] **Step 3:** Manual: navigate `/view-store/announcement_countdown` with stub — iframe loads, hash present.
- [ ] **Step 4:** Commit `feat: view-store embeds local HTML templates` (pending user request)

**Day 1 done when:** coverage script green; View Store opens local stub without Shopify.

---

## Day 2 — T1 Pulse Nutrition (full 18 sections)

**Outcome:** Complete Pulse HTML page with all T1 points + working countdown/FAQ JS.

### Task 2.1: Pulse page structure

**Files:**
- Create/replace: `frontend/public/view-templates/pulse/index.html`
- Optional: `frontend/public/view-templates/pulse/pulse.css` (niche overrides)

- [x] **Step 1:** Build page chrome: announcement `#vs-announcement_countdown`, header, hero.
- [x] **Step 2:** Add homepage blocks: `#vs-limited_time_offer`, `#vs-review_videos`, `#vs-brand_marquee` **omit** (not in T1), `#vs-trust_benefits`, `#vs-footer_faq`, `#vs-payment_logos`, footer.
- [x] **Step 3:** Add PDP column/section: `#vs-pdp_basics`, `#vs-rating_above_title`, `#vs-benefit_bullets`, `#vs-low_stock`, `#vs-qty_discount`, `#vs-sticky_atc`, `#vs-how_to_use`, `#vs-comparison`, `#vs-reviews_section`, `#vs-product_faq`, `#vs-related_products`.
- [x] **Step 4:** Add cart panel/section `#vs-cart_layout`.
- [x] **Step 5:** Wire `base.css`, `sections.css`, `scroll.js`, countdown tick JS, FAQ accordion.
- [x] **Step 6:** Verify every T1 id exists: run `rg 'id="vs-' pulse/index.html` and diff against T1 list (18 ids).
- [x] **Step 7:** Browser check: `/view-store/how_to_use` → Pulse tab → scrolls to how-to.
- [ ] **Step 8:** Commit `feat: pulse view-template with 18 checklist sections` (pending user request)

**Day 2 done when:** all 18 Pulse ids present and 3 sample View Store codes scroll correctly.

---

## Day 3 — T2 Soundwave (full 18 sections)

**Outcome:** Earbuds-style multipage template; marquee, wishlist, color/size, express pay.

**Handoff plan (use this for the Day 3 agent):**  
`docs/superpowers/plans/2026-11-20-day3-soundwave.md`

That doc has page split, catalog `SOUNDWAVE` path pattern (mirror Pulse), all 18 ids, verify steps, and a paste-ready agent prompt. Prefer multipage (home/product/cart) over a single stub page.

### Task 3.1: Soundwave page (summary — details in handoff plan)

**Files:**
- Replace stub: `frontend/public/view-templates/soundwave/index.html`
- Create: `soundwave/product.html`, `soundwave/cart.html`, `soundwave/soundwave.css`, `soundwave/site.js`
- Update: `frontend/src/data/viewStores/catalog.ts` (`SOUNDWAVE` paths)

- [ ] **Step 1:** Distinct visual system (tech / earbuds — not Pulse gold-noir).
- [ ] **Step 2:** Implement all **18** T2 ids (include `#vs-brand_marquee`, `#vs-wishlist`, `#vs-color_size`, `#vs-express_pay`, `#vs-photo_reviews`).
- [ ] **Step 3:** CSS marquee animation; wishlist; color/size; express pay on cart.
- [ ] **Step 4:** Catalog `path` overrides per page + coverage assert PASS.
- [ ] **Step 5:** Deep-link verify the five unique codes above.
- [ ] **Step 6:** Commit only if user asks (`feat: soundwave view-template with 18 checklist sections`)

**Day 3 done when:** brand_marquee / wishlist / color_size / express_pay / photo_reviews deep-links work on Soundwave.

---

## Day 4 — T3 IronFit (full 15 sections)

**Outcome:** Apparel template emphasizing sticky ATC, low stock, photo reviews, size selectors.

### Task 4.1: IronFit page

**Files:**
- Create: `frontend/public/view-templates/ironfit/index.html`

- [ ] **Step 1:** Apparel PDP layout (tee mock, size chips, color swatches).
- [ ] **Step 2:** Implement all **15** T3 ids.
- [ ] **Step 3:** Sticky ATC bar (`position: sticky` / fixed bottom) `#vs-sticky_atc`.
- [ ] **Step 4:** Low-stock meter `#vs-low_stock`; photo review grid `#vs-photo_reviews`.
- [ ] **Step 5:** Id audit (15) + scroll tests for `sticky_atc`, `low_stock`, `wishlist`.
- [ ] **Step 6:** Commit `feat: ironfit view-template with 15 checklist sections`

**Day 4 done when:** sticky ATC visible while scrolling IronFit preview.

---

## Day 5 — T4 Aura Home (full 14 sections)

**Outcome:** Homepage-heavy lifestyle template; fills third slot for marquee, how-to, comparison, footer FAQ, express pay.

### Task 5.1: Aura page

**Files:**
- Create: `frontend/public/view-templates/aura/index.html`

- [ ] **Step 1:** Editorial homepage (story + product cards).
- [ ] **Step 2:** Implement all **14** T4 ids (countdown, LTO, review_videos, photo_reviews, brand_marquee, trust_benefits, product_faq, color_size, comparison, how_to_use, footer_faq, wishlist, express_pay — count carefully to 14 per matrix).
- [ ] **Step 3:** Id audit + `/view-store/footer_faq` includes Aura among tabs.
- [ ] **Step 4:** Commit `feat: aura view-template with 14 checklist sections`

**Day 5 done when:** every code that needs Aura as 3rd placement resolves ≥3 tabs in UI.

---

## Day 6 — T5 Checkout Lab (full 11 sections) + matrix freeze

**Outcome:** Cart-first template; complete third placements for cart/express/low_stock/qty/marquee/related.

### Task 6.1: Checkout page

**Files:**
- Create: `frontend/public/view-templates/checkout/index.html`

- [ ] **Step 1:** Full-width cart layout `#vs-cart_layout` + express wallets `#vs-express_pay`.
- [ ] **Step 2:** Compact buy-box strip on same page: `#vs-low_stock`, `#vs-qty_discount`, `#vs-related_products`, `#vs-payment_logos`, `#vs-brand_marquee` (trust strip).
- [ ] **Step 3:** Id audit (11).
- [ ] **Step 4:** Re-run coverage script — still ≥3 for all 23.
- [ ] **Step 5:** Manual matrix walk: for each of 23 codes open View Store, confirm **exactly the templates with ●** appear (3 or 4 tabs).
- [ ] **Step 6:** Commit `feat: checkout view-template; freeze 5-template coverage matrix`

**Day 6 done when:** coverage script + manual 23-code tab check pass.

---

## Day 7 — Polish: motion, mobile, highlight, content quality

**Outcome:** Templates look intentional; scroll highlight reliable; mobile iframe usable.

### Task 7.1: UX polish

- [ ] **Step 1:** Unify scroll highlight animation in `base.css` (outline/pulse, 2.5s).
- [ ] **Step 2:** Ensure countdown JS works in all templates that include it (T1–T4).
- [ ] **Step 3:** FAQ accordion accessible (`button` + `aria-expanded`).
- [ ] **Step 4:** Mobile pass: iframe width 390px — no horizontal overflow on T1–T5.
- [ ] **Step 5:** Replace any lorem with niche-specific copy (Pulse creatine, Soundwave earbuds, etc.).
- [ ] **Step 6:** Commit `polish: view-templates motion, a11y, mobile`

**Day 7 done when:** spot-check 8 codes on phone-width look good.

---

## Day 8 — App integration hardening

**Outcome:** FindingActions / Top Findings / Checklist / Recommendations all use HTML catalog; empty states correct.

### Task 8.1: Wire & clean API

**Files:**
- Modify: `ViewStoreClient.tsx`, `ViewStoreButton.tsx`, `FindingActions.tsx`
- Modify: `catalog.ts` helpers (`hasViewStoreLinks`, `viewStoreHref`)
- Remove Shopify-only fields from types if still present

- [ ] **Step 1:** Confirm Top Findings “View store” uses new catalog for `footer_faq`, `how_to_use`, `wishlist`, `low_stock`.
- [ ] **Step 2:** `low_stock` tabs = Pulse, IronFit, Checkout only.
- [ ] **Step 3:** Copy updates: “Demo templates” not “Live store”.
- [ ] **Step 4:** Deep-link from recommendations rows works.
- [ ] **Step 5:** Commit `feat: audit UI uses HTML view-templates catalog`

**Day 8 done when:** clicking View store from Top Findings never hits Shopify URLs.

---

## Day 9 — Remove Shopify embed dependency

**Outcome:** Delete `/store-embed` proxy and dead Shopify catalog paths; docs updated.

### Task 9.1: Cutover cleanup

**Files:**
- Delete: `frontend/src/app/store-embed/[store]/[[...path]]/route.ts` (and folder)
- Clean: any imports of `LIVE_STORES` / myshopify origins from `viewStores/`
- Update: `docs/` notes if `VIEW_STORES.md` exists — point to HTML templates
- Modify: `project_run_command.txt` only if it mentioned store-embed (optional)

- [ ] **Step 1:** Grep repo for `store-embed`, `myshopify.com`, `y9yn6k`, `6cr3ph` in frontend src — remove from View Store path.
- [ ] **Step 2:** Delete proxy route; confirm `npm run build` / `tsc` pass.
- [ ] **Step 3:** Smoke: `/view-store/wishlist` still works.
- [ ] **Step 4:** Commit `chore: remove Shopify store-embed from View Store`

**Day 9 done when:** no View Store code path fetches Shopify.

---

## Day 10 — QA matrix, fixes, handoff

**Outcome:** Full 23-code QA checklist signed off; known issues listed; ready for users.

### Task 10.1: Formal QA

- [ ] **Step 1:** Fill QA table (code → expected templates → scroll ok Y/N) for all 23.
- [ ] **Step 2:** Fix any missing `id="vs-…"` or wrong catalog entry.
- [ ] **Step 3:** Re-run coverage script + `tsc --noEmit`.
- [ ] **Step 4:** Write short handoff note in plan footer or `docs/VIEW_TEMPLATES.md`: how to add a 24th checklist point (add section to ≥3 templates + catalog row).
- [ ] **Step 5:** Final commit `test: view-templates QA pass for 23 checklist codes`

**Day 10 done when:** QA table 23/23 green; handoff doc exists.

---

## Daily definition of done (all days)

1. Commits are small and message explains *why*.
2. Coverage invariant: every code still ≥3 templates after that day’s work.
3. At least one real browser verification of View Store scroll for a code touched that day.

---

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| HTML pages become huge | Shared CSS; keep each template one `index.html` but section partials only if needed later |
| Scroll fails (hash / late layout) | `scroll.js` retries at 80ms / 400ms / 1200ms (same idea as old proxy) |
| Design looks same across 5 | Niche tokens per `*-theme` class on `<body>` |
| Scope creep past 23 points | Out of scope until checklist grows; Day 10 doc explains extension |

---

## Spec self-review

- [x] All 23 codes appear in matrix with ≥3 placements  
- [x] Each day has concrete files + checkbox steps  
- [x] Shopify removal scheduled (Day 9)  
- [x] Example button explicitly left alone  
- [x] No TBD/placeholder steps  

---

## Execution handoff

Plan saved to `docs/superpowers/plans/2026-11-20-view-store-html-templates.md`.

**Two execution options:**

1. **Subagent-Driven (recommended)** — fresh subagent per task/day, review between tasks  
2. **Inline Execution** — same chat, executing-plans with checkpoints  

Which approach?
