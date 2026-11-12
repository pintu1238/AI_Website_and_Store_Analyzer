import type { ChecklistGroup } from "@/constants/shopifyChecklist";

/** Brand-only accents — no per-group rainbow (keeps scanner UI premium & consistent). */
export const CHECKLIST_GROUP_THEME: Record<
  ChecklistGroup,
  { bar: string; chip: string }
> = {
  sale_urgency: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  stock_pressure: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  buy_bar: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  social_proof: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  brand_trust: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  product_clarity: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  product_education: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  discovery: {
    bar: "bg-[#637a1c]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#637a1c]/35",
  },
  checkout_ease: {
    bar: "bg-[#637a1c]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#637a1c]/35",
  },
};
