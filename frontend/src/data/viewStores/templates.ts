import type { ViewTemplateId } from "./types";

export type ViewTemplateMeta = {
  id: ViewTemplateId;
  name: string;
  niche: string;
  /** Public HTML entry */
  path: string;
};

export const VIEW_TEMPLATES: Record<ViewTemplateId, ViewTemplateMeta> = {
  pulse: {
    id: "pulse",
    name: "Pulse Nutrition",
    niche: "Creatine / supplements",
    path: "/view-templates/pulse/index.html",
  },
  soundwave: {
    id: "soundwave",
    name: "Auraflow",
    niche: "Earbuds / premium audio",
    path: "/view-templates/soundwave/index.html",
  },
  velora: {
    id: "velora",
    name: "Velora",
    niche: "Women's western wear",
    path: "/view-templates/velora/index.html",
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
