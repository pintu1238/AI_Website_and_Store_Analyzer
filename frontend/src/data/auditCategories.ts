export type AuditCategoryPreview = {
  key: string;
  label: string;
  weight: string;
  description: string;
};

export const AUDIT_CATEGORY_PREVIEWS: AuditCategoryPreview[] = [
  {
    key: "sale_urgency",
    label: "Sale Urgency",
    weight: "9%",
    description: "Countdown, Limited Offers",
  },
  {
    key: "stock_pressure",
    label: "Stock Pressure",
    weight: "9%",
    description: "Low Stock, Quantity Deals",
  },
  {
    key: "buy_bar",
    label: "Buy Bar",
    weight: "4%",
    description: "Sticky ATC",
  },
  {
    key: "social_proof",
    label: "Social Proof",
    weight: "17%",
    description: "Reviews, Photo Reviews, Review Videos, Rating Above Title",
  },
  {
    key: "brand_trust",
    label: "Brand Trust",
    weight: "13%",
    description: "Payment Logos, Brand Marquee, Trust Benefits",
  },
  {
    key: "product_clarity",
    label: "Product Clarity",
    weight: "13%",
    description: "PDP Basics, Benefits, Color & Size",
  },
  {
    key: "product_education",
    label: "Product Education",
    weight: "13%",
    description: "Product FAQ, Comparison, How-To-Use",
  },
  {
    key: "discovery",
    label: "Discovery",
    weight: "9%",
    description: "Related Products, Wishlist",
  },
  {
    key: "checkout_ease",
    label: "Checkout Ease",
    weight: "13%",
    description: "Cart Layout, Footer FAQ, Express Pay",
  },
];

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
