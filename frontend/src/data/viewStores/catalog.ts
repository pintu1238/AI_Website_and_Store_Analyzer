import { CHECKLIST_POINTS } from "@/constants/shopifyChecklist";

import { VIEW_TEMPLATES } from "./templates";
import type { ViewStoreEntry, ViewStoreLink, ViewTemplateId } from "./types";

/** Max demo templates shown per checklist point (Pulse + Velora + Auraflow). */
export const VIEW_STORE_MAX = 3;

type Placement = {
  templateId: ViewTemplateId;
  where: string;
  /** Optional page path when a template is multipage (defaults to template index). */
  path?: string;
};

const PULSE = {
  home: "/view-templates/pulse/index.html",
  product: "/view-templates/pulse/product.html",
  cart: "/view-templates/pulse/cart.html",
} as const;

const VELORA = {
  home: "/view-templates/velora/index.html",
  product: "/view-templates/velora/product.html",
  cart: "/view-templates/velora/cart.html",
} as const;

const SOUNDWAVE = {
  home: "/view-templates/soundwave/index.html",
  product: "/view-templates/soundwave/product.html",
  cart: "/view-templates/soundwave/cart.html",
} as const;

/**
 * Live View Store matrix: every checklist code → Pulse (1st) + Velora (2nd) + Auraflow (3rd).
 * Section anchors are always `#vs-{code}` — View Store scrolls to the missing point.
 */
const PLACEMENTS: Record<string, Placement[]> = {
  announcement_countdown: [
    { templateId: "pulse", where: "Home — top announcement countdown", path: PULSE.home },
    { templateId: "velora", where: "Home — sale announcement countdown", path: VELORA.home },
    { templateId: "soundwave", where: "Top announcement bar — countdown", path: SOUNDWAVE.home },
  ],
  limited_time_offer: [
    { templateId: "pulse", where: "Home — deals of the day", path: PULSE.home },
    { templateId: "velora", where: "Home — Ready for a Fresh Look sale", path: VELORA.home },
    { templateId: "soundwave", where: "Homepage — limited offer products", path: SOUNDWAVE.home },
  ],
  low_stock: [
    { templateId: "pulse", where: "Product page — low-stock cue", path: PULSE.product },
    { templateId: "velora", where: "Product page — low-stock cue", path: VELORA.product },
    { templateId: "soundwave", where: "PDP — low-stock urgency", path: SOUNDWAVE.product },
  ],
  qty_discount: [
    { templateId: "pulse", where: "Product page — pack pricing", path: PULSE.product },
    { templateId: "velora", where: "Product page — Buy 1 / 2 / 3 packs", path: VELORA.product },
    { templateId: "soundwave", where: "PDP — bundle / qty pricing", path: SOUNDWAVE.product },
  ],
  sticky_atc: [
    { templateId: "pulse", where: "Product page — sticky ATC", path: PULSE.product },
    { templateId: "velora", where: "Product page — sticky ATC", path: VELORA.product },
    { templateId: "soundwave", where: "Sticky ATC on product scroll", path: SOUNDWAVE.product },
  ],
  review_videos: [
    { templateId: "pulse", where: "Home — review video strip", path: PULSE.home },
    { templateId: "velora", where: "Home — customer saying / UGC", path: VELORA.home },
    { templateId: "soundwave", where: "Customer review videos", path: SOUNDWAVE.home },
  ],
  payment_logos: [
    { templateId: "pulse", where: "Home footer — payment logos", path: PULSE.home },
    { templateId: "velora", where: "Home footer — payment logos", path: VELORA.home },
    { templateId: "soundwave", where: "Footer — payment logos", path: SOUNDWAVE.home },
  ],
  reviews_section: [
    { templateId: "pulse", where: "Product page — reviews", path: PULSE.product },
    { templateId: "velora", where: "Product page — What they are saying", path: VELORA.product },
    { templateId: "soundwave", where: "PDP — reviews section", path: SOUNDWAVE.product },
  ],
  photo_reviews: [
    { templateId: "pulse", where: "Product page — photo reviews / UGC", path: PULSE.product },
    { templateId: "velora", where: "Product page — photo reviews gallery", path: VELORA.product },
    { templateId: "soundwave", where: "Reviews — photo gallery", path: SOUNDWAVE.product },
  ],
  rating_above_title: [
    { templateId: "pulse", where: "Product page — rating above title", path: PULSE.product },
    { templateId: "velora", where: "Product page — rating above title", path: VELORA.product },
    { templateId: "soundwave", where: "Rating above product title", path: SOUNDWAVE.product },
  ],
  brand_marquee: [
    { templateId: "pulse", where: "Home — media / brand marquee", path: PULSE.home },
    { templateId: "velora", where: "Home — brand highlights marquee", path: VELORA.home },
    { templateId: "soundwave", where: "Homepage — brand logo marquee", path: SOUNDWAVE.home },
  ],
  trust_benefits: [
    { templateId: "pulse", where: "Home — trust benefits", path: PULSE.home },
    { templateId: "velora", where: "Home — Shop with Confidence", path: VELORA.home },
    { templateId: "soundwave", where: "Shipping / pay / returns trust", path: SOUNDWAVE.home },
  ],
  pdp_basics: [
    { templateId: "pulse", where: "Product page — buy box", path: PULSE.product },
    { templateId: "velora", where: "Product page — Zip Hoodie buy box", path: VELORA.product },
    { templateId: "soundwave", where: "Product page basics", path: SOUNDWAVE.product },
  ],
  product_faq: [
    { templateId: "pulse", where: "Product page — FAQ", path: PULSE.product },
    { templateId: "velora", where: "Product page — FAQ accordion", path: VELORA.product },
    { templateId: "soundwave", where: "Product FAQ section", path: SOUNDWAVE.product },
  ],
  benefit_bullets: [
    { templateId: "pulse", where: "Product page — benefit bullets", path: PULSE.product },
    { templateId: "velora", where: "Product page — Why you'll love", path: VELORA.product },
    { templateId: "soundwave", where: "Key benefit list", path: SOUNDWAVE.product },
  ],
  color_size: [
    { templateId: "pulse", where: "Product page — size + flavour", path: PULSE.product },
    { templateId: "velora", where: "Product page — set + size selectors", path: VELORA.product },
    { templateId: "soundwave", where: "Color swatches + specs", path: SOUNDWAVE.product },
  ],
  comparison: [
    { templateId: "pulse", where: "Product page — comparison", path: PULSE.product },
    { templateId: "velora", where: "Product page — How she wears", path: VELORA.product },
    { templateId: "soundwave", where: "Comparison section", path: SOUNDWAVE.product },
  ],
  how_to_use: [
    { templateId: "pulse", where: "Product page — how to use", path: PULSE.product },
    { templateId: "velora", where: "Product page — Details / how to use", path: VELORA.product },
    { templateId: "soundwave", where: "How to pair / use", path: SOUNDWAVE.product },
  ],
  cart_layout: [
    { templateId: "pulse", where: "Cart page — lines / subtotal", path: PULSE.cart },
    { templateId: "velora", where: "Cart page — lines / subtotal", path: VELORA.cart },
    { templateId: "soundwave", where: "Cart page — lines / subtotal", path: SOUNDWAVE.cart },
  ],
  footer_faq: [
    { templateId: "pulse", where: "Home — FAQ above footer", path: PULSE.home },
    { templateId: "velora", where: "Home — FAQ above footer", path: VELORA.home },
    { templateId: "soundwave", where: "Site FAQ near footer", path: SOUNDWAVE.home },
  ],
  related_products: [
    { templateId: "pulse", where: "Product page — related products", path: PULSE.product },
    { templateId: "velora", where: "Product page — Related products", path: VELORA.product },
    { templateId: "soundwave", where: "Related products strip", path: SOUNDWAVE.product },
  ],
  wishlist: [
    { templateId: "pulse", where: "Product page — wishlist", path: PULSE.product },
    { templateId: "velora", where: "Product page — ATC / buy row", path: VELORA.product },
    { templateId: "soundwave", where: "Wishlist / ATC row", path: SOUNDWAVE.product },
  ],
  express_pay: [
    { templateId: "pulse", where: "Cart — express pay wallets", path: PULSE.cart },
    { templateId: "velora", where: "Cart — express pay wallets", path: VELORA.cart },
    { templateId: "soundwave", where: "Cart — express pay wallets", path: SOUNDWAVE.cart },
  ],
};

const LABEL_BY_CODE = Object.fromEntries(
  CHECKLIST_POINTS.map((p) => [p.code, p.label]),
) as Record<string, string>;

function toLinks(code: string, placements: Placement[]): ViewStoreLink[] {
  return placements.slice(0, VIEW_STORE_MAX).map((p) => {
    const meta = VIEW_TEMPLATES[p.templateId];
    return {
      id: `${code}_${p.templateId}`,
      templateId: p.templateId,
      templateName: meta.name,
      where: p.where,
      path: p.path ?? meta.path,
      hash: `#vs-${code}`,
    };
  });
}

const LINKS: Record<string, ViewStoreLink[]> = Object.fromEntries(
  Object.entries(PLACEMENTS).map(([code, placements]) => [
    code,
    toLinks(code, placements),
  ]),
);

/** Strip `missing_` prefix from finding codes so audit → View Store resolves. */
export function normalizeViewStoreCode(raw?: string | null): string | null {
  if (!raw) return null;
  let code = raw.trim().toLowerCase();
  if (code.startsWith("missing_")) code = code.slice("missing_".length);
  if (code in LINKS && (LINKS[code]?.length ?? 0) > 0) return code;
  return null;
}

export function getViewStoreEntry(raw?: string | null): ViewStoreEntry | null {
  const code = normalizeViewStoreCode(raw);
  if (!code) return null;
  const links = LINKS[code]?.slice(0, VIEW_STORE_MAX) ?? [];
  if (links.length === 0) return null;
  return {
    code,
    label: LABEL_BY_CODE[code] ?? code,
    links,
  };
}

export function hasViewStoreLinks(raw?: string | null): boolean {
  return Boolean(getViewStoreEntry(raw)?.links.length);
}

export function viewStoreUnavailable(raw?: string | null): boolean {
  return !hasViewStoreLinks(raw);
}

export function viewStoreHref(
  code: string,
  templateId?: string,
  opts?: { admin?: boolean },
): string {
  const q = templateId ? `?template=${encodeURIComponent(templateId)}` : "";
  const base = opts?.admin ? "/admin/view-store" : "/view-store";
  return `${base}/${encodeURIComponent(code)}${q}`;
}

export function embedSrcForLink(link: ViewStoreLink): string {
  return `${link.path}${link.hash}`;
}

/** Exposed for coverage script / tests */
export function getAllPlacements(): Record<string, ViewStoreLink[]> {
  return LINKS;
}
