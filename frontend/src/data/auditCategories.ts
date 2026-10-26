export type AuditCategoryPreview = {
  key: string;
  label: string;
  weight: string;
  description: string;
};

export const AUDIT_CATEGORY_PREVIEWS: AuditCategoryPreview[] = [
  {
    key: "urgency",
    label: "Urgency",
    weight: "22%",
    description: "Countdown, limited offers, low stock, quantity deals, sticky ATC",
  },
  {
    key: "trust",
    label: "Trust",
    weight: "30%",
    description: "Reviews, photo reviews, payment logos, ratings, brand proof, trust benefits",
  },
  {
    key: "pdp",
    label: "Product page",
    weight: "26%",
    description: "PDP basics, FAQ, benefits, variants, comparison, how-to-use",
  },
  {
    key: "cart",
    label: "Site & cart",
    weight: "22%",
    description: "Cart layout, footer FAQ, related products, wishlist, express pay",
  },
];

export const MARKETING_AUDIT_MODULES = [
  "Shopify conversion checklist (23 points)",
  "Urgency & scarcity signals",
  "Trust & social proof",
  "Product page conversion blocks",
  "Cart & site-wide trust features",
  "Equal-weight store score out of 100",
  "Missing-feature findings & fix hints",
  "Homepage + product + cart scan focus",
];

export { CHECKLIST_TOTAL_POINTS as SHOPIFY_CHECKLIST_TOTAL } from "@/constants/shopifyChecklist";

