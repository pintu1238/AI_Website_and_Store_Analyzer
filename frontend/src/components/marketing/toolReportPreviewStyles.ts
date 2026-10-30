import { cn } from "@/lib/utils";

import { interactiveCard } from "./marketingCardStyles";

/** Shared shell for tool landing sample-report mocks — mobile-safe padding. */
export const toolReportPreviewCard = cn(
  interactiveCard,
  "relative z-10 w-full min-w-0 overflow-visible p-4 sm:p-5 lg:p-6",
);

/** Score row + badge chip — stacks on narrow viewports. */
export const toolReportPreviewScoreRow =
  "relative mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4";

export const toolReportPreviewBadgeChip =
  "inline-flex w-fit max-w-full shrink-0 rounded-full bg-[#c4f542] px-3 py-1 text-[11px] font-semibold leading-snug text-[#111111] sm:text-xs";