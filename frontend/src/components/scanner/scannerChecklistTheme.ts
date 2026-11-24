import type { ChecklistGroup } from "@/constants/shopifyChecklist";

/** Brand-only accents — no per-group rainbow (keeps scanner UI premium & consistent). */
const BRAND = {
  bar: "bg-[#c4f542]",
  chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
};
const BRAND_ALT = {
  bar: "bg-[#637a1c]",
  chip: "bg-[#eef6c4] text-[#3f6212] border-[#637a1c]/35",
};

export const CHECKLIST_GROUP_THEME: Record<
  ChecklistGroup,
  { bar: string; chip: string }
> = {
  sale_urgency: BRAND,
  stock_pressure: BRAND,
  buy_bar: BRAND,
  social_proof: BRAND,
  brand_trust: BRAND,
  product_clarity: BRAND,
  product_education: BRAND,
  discovery: BRAND_ALT,
  checkout_ease: BRAND_ALT,
};
