import type { ReactNode } from "react";

import { GROUP_LABELS } from "@/constants/checklistDisplay";
import { impactBadgeClass, impactBadgeLabel } from "@/lib/impactLevelStyles";
import { cn } from "@/lib/utils";

function groupBadgeClass(key: string) {
  const map: Record<string, string> = {
    urgency:
      "border-[#fbbf24]/50 bg-[#fffbeb] text-[#b45309] dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-200",
    sale_urgency:
      "border-[#fbbf24]/50 bg-[#fffbeb] text-[#b45309] dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-200",
    stock_pressure:
      "border-[#fbbf24]/50 bg-[#fffbeb] text-[#b45309] dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-200",
    buy_bar:
      "border-[#fbbf24]/50 bg-[#fffbeb] text-[#b45309] dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-amber-200",
    trust:
      "border-[#111111]/12 bg-[#f4f5f3] text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#f4f4f5]",
    social_proof:
      "border-[#111111]/12 bg-[#f4f5f3] text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#f4f4f5]",
    brand_trust:
      "border-[#111111]/12 bg-[#f4f5f3] text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#f4f4f5]",
    pdp:
      "border-[#c4f542]/50 bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]",
    product_clarity:
      "border-[#c4f542]/50 bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]",
    product_education:
      "border-[#c4f542]/50 bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]",
    cart:
      "border-[#f59e0b]/35 bg-[#fff7ed] text-[#c2410c] dark:border-orange-400/35 dark:bg-orange-400/10 dark:text-orange-200",
    discovery:
      "border-[#f59e0b]/35 bg-[#fff7ed] text-[#c2410c] dark:border-orange-400/35 dark:bg-orange-400/10 dark:text-orange-200",
    checkout_ease:
      "border-[#f59e0b]/35 bg-[#fff7ed] text-[#c2410c] dark:border-orange-400/35 dark:bg-orange-400/10 dark:text-orange-200",
  };
  return (
    map[key] ??
    "border-[#e5e7eb] bg-white text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#d4d4d8]"
  );
}

export function ChecklistGroupBadge({
  groupKey,
  className,
}: {
  groupKey: string;
  className?: string;
}) {
  const key = groupKey.toLowerCase();
  const label =
    GROUP_LABELS[key] ??
    GROUP_LABELS[groupKey] ??
    groupKey.replaceAll("_", " ");

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight",
        groupBadgeClass(key),
        className,
      )}
    >
      {label}
    </span>
  );
}

export function ImpactLevelBadge({
  label,
  className,
  surface = "plain",
}: {
  label: string;
  className?: string;
  surface?: "plain" | "tinted";
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-[3.75rem] shrink-0 items-center justify-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]",
        impactBadgeClass(label, surface),
        className,
      )}
    >
      {impactBadgeLabel(label)}
    </span>
  );
}

/** Group + impact pills — sit above the title on the left */
export function FindingBadgeStack({
  groupKey,
  impactLabel,
  className,
  children,
}: {
  groupKey: string;
  impactLabel: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <ChecklistGroupBadge groupKey={groupKey} />
      <ImpactLevelBadge label={impactLabel} />
      {children}
    </div>
  );
}

/** Example + expand controls — right side of the row */
export function FindingActionsRail({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-end gap-2 sm:flex-nowrap",
        className,
      )}
    >
      {children}
    </div>
  );
}