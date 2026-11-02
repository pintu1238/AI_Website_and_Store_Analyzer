import type { ReactNode } from "react";

import { GROUP_LABELS } from "@/constants/checklistDisplay";
import { impactBadgeClass, impactBadgeLabel } from "@/lib/impactLevelStyles";
import { cn } from "@/lib/utils";

function groupBadgeClass(key: string) {
  const map: Record<string, string> = {
    urgency: "border-[#fbbf24]/50 bg-[#fffbeb] text-[#b45309]",
    trust: "border-[#111111]/12 bg-[#f4f5f3] text-[#111111]",
    pdp: "border-[#c4f542]/50 bg-[#eef6c4] text-[#3f6212]",
    cart: "border-[#f59e0b]/35 bg-[#fff7ed] text-[#c2410c]",
  };
  return map[key] ?? "border-[#e5e7eb] bg-white text-[#6b7280]";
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