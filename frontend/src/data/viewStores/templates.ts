import type { ViewTemplateId } from "./types";

export type ViewTemplateMeta = {
  id: ViewTemplateId;
  name: string;
  niche: string;
  /** Public HTML entry */
  path: string;
  /** When false, hidden from View Store template picker until launch-ready. */
  published?: boolean;
};

export const VIEW_TEMPLATES: Record<ViewTemplateId, ViewTemplateMeta> = {
  pulse: {
    id: "pulse",
    name: "Creatine Website",
    niche: "Creatine / supplements",
    path: "/view-templates/pulse/index.html",
  },
  soundwave: {
    id: "soundwave",
    name: "Earbuds Website",
    niche: "Earbuds / premium audio",
    path: "/view-templates/soundwave/index.html",
  },
  velora: {
    id: "velora",
    name: "Ladies Clothes Website",
    niche: "Dresses, hoodies & jackets",
    path: "/view-templates/velora/index.html",
  },
  girlspurse: {
    id: "girlspurse",
    name: "Girls Purse Website",
    niche: "Handbags, totes & crossbody",
    path: "/view-templates/girlspurse/index.html",
    published: false,
  },
  girlsfootwear: {
    id: "girlsfootwear",
    name: "Girls FootWear Website",
    niche: "Footwear, sneakers & sandals",
    path: "/view-templates/girlsfootwear/index.html",
    published: false,
  },
  ironfit: {
    id: "ironfit",
    name: "IronFit",
    niche: "Gym apparel",
    path: "/view-templates/ironfit/index.html",
  },
  aura: {
    id: "aura",
    name: "Aura Home",
    niche: "Lifestyle homepage",
    path: "/view-templates/aura/index.html",
  },
  checkout: {
    id: "checkout",
    name: "Checkout Lab",
    niche: "Cart + conversion",
    path: "/view-templates/checkout/index.html",
  },
};

export const VIEW_TEMPLATE_LIST = Object.values(VIEW_TEMPLATES);

export function isViewTemplateId(raw: string): raw is ViewTemplateId {
  return raw in VIEW_TEMPLATES;
}

export function isViewTemplatePublished(id: ViewTemplateId): boolean {
  return VIEW_TEMPLATES[id].published !== false;
}
