import type { ChecklistGroup } from "@/constants/shopifyChecklist";

/** Brand-only accents — no per-group rainbow (keeps scanner UI premium & consistent). */
export const CHECKLIST_GROUP_THEME: Record<
  ChecklistGroup,
  { bar: string; chip: string }
> = {
  urgency: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  trust: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  pdp: {
    bar: "bg-[#c4f542]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#c4f542]/30",
  },
  cart: {
    bar: "bg-[#637a1c]",
    chip: "bg-[#eef6c4] text-[#3f6212] border-[#637a1c]/35",
  },
};