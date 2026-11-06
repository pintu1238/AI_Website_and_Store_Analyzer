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
    description: "Countdown, Limited Offers, Low Stock, Quantity Deals, Sticky ATC",
  },
  {
    key: "trust",
    label: "Trust",
    weight: "30%",
    description: "Reviews, Photo Reviews, Payment Logos, Ratings, Brand Proof, Trust Benefits",
  },
  {
    key: "pdp",
    label: "Product Page",
    weight: "29%",
    description: "PDP Basics, FAQ, Benefits, Variants, Comparison, How-To-Use",
  },
  {
    key: "cart",
    label: "Site & Cart",
    weight: "19%",
    description: "Cart Layout, Footer FAQ, Related Products, Wishlist, Express Pay",
  },
];

export const MARKETING_AUDIT_MODULES = [
  "Shopify conversion checklist",
  "Urgency & scarcity signals",
  "Trust & social proof",
  "Product Page Conversion Blocks",
  "Cart & Site-Wide Trust Features",
  "Equal-weight store score out of 100",
  "Missing-feature findings & fix hints",
  "Homepage + product + cart scan focus",
];

export { CHECKLIST_TOTAL_POINTS as SHOPIFY_CHECKLIST_TOTAL } from "@/constants/shopifyChecklist";