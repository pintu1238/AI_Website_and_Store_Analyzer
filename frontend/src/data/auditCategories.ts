import type { ChecklistGroup } from "@/constants/shopifyChecklist";
import { CHECKLIST_GROUPS } from "@/constants/shopifyChecklist";
import { categoryWeightLabel } from "@/lib/categoryWeights";

export type AuditCategoryPreview = {
  key: string;
  label: string;
  weight: string;
  description: string;
};

const CATEGORY_COPY: Record<
  ChecklistGroup,
  { label: string; description: string }
> = {
  sale_urgency: {
    label: "Sale Urgency",
    description: "Countdown, Limited Offers",
  },
  stock_pressure: {
    label: "Stock Pressure",
    description: "Low Stock, Quantity Deals",
  },
  buy_bar: {
    label: "Buy Bar",
    description: "Sticky ATC",
  },
  social_proof: {
    label: "Social Proof",
    description: "Reviews, Photo Reviews, Review Videos, Rating Above Title",
  },
  brand_trust: {
    label: "Brand Trust",
    description: "Payment Logos, Brand Marquee, Trust Benefits",
  },
  product_clarity: {
    label: "Product Clarity",
    description: "PDP Basics, Benefits, Color & Size",
  },
  product_education: {
    label: "Product Education",
    description: "Product FAQ, Comparison, How-To-Use",
  },
  discovery: {
    label: "Discovery",
    description: "Related Products, Wishlist",
  },
  checkout_ease: {
    label: "Checkout Ease",
    description: "Cart Layout, Footer FAQ, Express Pay",
  },
};

export const AUDIT_CATEGORY_PREVIEWS: AuditCategoryPreview[] = CHECKLIST_GROUPS.map(
  (key) => {
    const copy = CATEGORY_COPY[key];
    return {
      key,
      label: copy.label,
      weight: categoryWeightLabel(key),
      description: copy.description,
    };
  },
);

export const MARKETING_AUDIT_MODULES = [
  "Shopify conversion checklist",
  "Sale urgency & stock pressure",
  "Social proof & brand trust",
  "Product clarity & education",
  "Discovery & checkout ease",
  "Equal-weight store score out of 100",
  "Missing-feature findings & fix hints",
  "Homepage + product + cart scan focus",
];

export { CHECKLIST_TOTAL_POINTS as SHOPIFY_CHECKLIST_TOTAL } from "@/constants/shopifyChecklist";