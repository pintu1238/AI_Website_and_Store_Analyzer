import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type AppSummaryStatProps = {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  accent?: boolean;
  sub?: string;
  className?: string;
};

export function AppSummaryStat({
  label,
  value,
  icon: Icon,
  accent,
  sub,
  className,
}: AppSummaryStatProps) {
  return (
    <div
      className={cn(
        "app-summary-stat group/summary-stat relative flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white px-3.5 py-3 shadow-sm transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:bg-[#fcfef8] hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#171717] dark:shadow-none dark:hover:border-[rgba(196,245,66,0.3)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)] sm:px-4 sm:py-3.5",
        accent &&
          "border-[#c4f542]/45 bg-[#eef6c4]/55 dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)]",
        className,
      )}
    >
      <div
        className="app-summary-stat__glow pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-[#c4f542]/15 blur-2xl"
        aria-hidden
      />
      <div className="relative min-w-0">
        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#6b7280] sm:text-[10px] sm:tracking-[0.14em]">
          {toHeadingCase(label)}
        </p>
        <p className="mt-0.5 text-base font-semibold tabular-nums tracking-tight text-[#111111] transition-colors duration-300 group-hover/summary-stat:text-[#3f6212] sm:mt-1 sm:text-lg dark:text-[#fafafa] dark:group-hover/summary-stat:text-[#c4f542]">
          {value}
        </p>
        {sub ? (
          <p className="mt-1 text-[10px] leading-snug text-red-600 sm:text-[11px]">{sub}</p>
        ) : null}
      </div>
      <span
        className={cn(
          "app-summary-stat__icon relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-[transform,background-color,color,box-shadow] duration-300 group-hover/summary-stat:scale-110 sm:h-10 sm:w-10",
          accent
            ? "bg-[#111111] text-[#c4f542] shadow-[0_6px_16px_rgba(17,17,17,0.18)] group-hover/summary-stat:bg-[#c4f542] group-hover/summary-stat:text-[#111111] group-hover/summary-stat:shadow-[0_8px_20px_rgba(196,245,66,0.3)]"
            : "border border-[#e5e7eb] bg-[#f4f5f3] text-[#111111] group-hover/summary-stat:border-[#c4f542]/45 group-hover/summary-stat:bg-[#eef6c4]/80 dark:border-[#3f3f46] dark:bg-[#27272a] dark:!text-[#fafafa] dark:group-hover/summary-stat:bg-[#2a3218]",
        )}
        aria-hidden
      >
        <Icon className="h-4 w-4" strokeWidth={2} />
      </span>
    </div>
  );
}
