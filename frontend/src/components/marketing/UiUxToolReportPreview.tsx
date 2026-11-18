"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertCircle, ArrowUpRight, LayoutDashboard, Layers } from "lucide-react";

import { HealthRing } from "@/components/dashboard/HealthRing";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { CHECKLIST_GROUP_THEME } from "@/components/scanner/scannerChecklistTheme";
import { AUDIT_CATEGORIES } from "@/constants/report";
import { CHECKLIST_TOTAL_POINTS, type ChecklistGroup } from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import {
  SAMPLE_GROUP_SCORES,
  SAMPLE_OVERALL_SCORE,
  SAMPLE_PRESENT_COUNT,
  SAMPLE_REPORT,
} from "@/data/sampleReport";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const panel =
  "rounded-[14px] border border-[#e5e7eb] bg-white p-4 dark:border-[#333338] dark:bg-[#171717]";

export function UiUxToolReportPreview() {
  const overall = Math.round(SAMPLE_OVERALL_SCORE);

  const strongGroups = useMemo(
    () =>
      AUDIT_CATEGORIES.map((cat) => ({
        key: cat.key as ChecklistGroup,
        label: cat.label,
        score: Math.round(SAMPLE_GROUP_SCORES[cat.key as ChecklistGroup]),
      }))
        .filter((g) => g.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4),
    [],
  );

  const gaps = SAMPLE_REPORT.weaknesses.slice(0, 3);

  return (
    <div className="group/preview w-full overflow-hidden bg-[#fafaf9] text-left dark:bg-[#0f0f0f]">
      <div className="h-1 w-full bg-[#c4f542]" aria-hidden />

      <div className="border-b border-[#e5e7eb] px-5 py-4 dark:border-[#27272a] sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
              <LayoutDashboard className="h-3.5 w-3.5 text-[#c4f542]" {...lucideDefaults} />
              {toHeadingCase("Workspace dashboard")}
            </p>
            <p className="mt-2 truncate text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {SAMPLE_REPORT.storeName}
            </p>
            <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">{SAMPLE_REPORT.domain}</p>
          </div>
          <span className="shrink-0 rounded-full border border-[#c4f542]/40 bg-[#c4f542]/15 px-2.5 py-1 text-[10px] font-semibold text-[#3f6212] dark:text-[#d9f99d]">
            {toHeadingCase("Demo")}
          </span>
        </div>
      </div>

      <div className="space-y-3 px-5 py-4 sm:px-6 sm:py-5">
        <div className={panel}>
          <div className="flex items-center gap-4">
            <HealthRing value={overall} size={96} label="Score" />
            <dl className="grid min-w-0 flex-1 grid-cols-2 gap-2">
              {[
                { label: "Checklist", value: `${SAMPLE_PRESENT_COUNT}/${CHECKLIST_TOTAL_POINTS}` },
                { label: "Groups", value: "9" },
                { label: "Pages", value: String(SAMPLE_REPORT.pagesFetched) },
                { label: "Status", value: "Done" },
              ].map((chip) => (
                <div
                  key={chip.label}
                  className="rounded-[10px] border border-[#e8ebe4] bg-[#fafaf9] px-2 py-1.5 dark:border-[#3f3f46] dark:bg-[#141414]"
                >
                  <dt className="text-[9px] font-semibold uppercase tracking-wide text-[#6b7280] dark:text-[#a1a1aa]">
                    {chip.label}
                  </dt>
                  <dd className="text-sm font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {chip.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className={panel}>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-[#c4f542]" {...lucideDefaults} />
            <p className="text-xs font-semibold text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Strongest groups")}
            </p>
          </div>
          <ul className="mt-3 space-y-2">
            {strongGroups.map((group) => {
              const theme = CHECKLIST_GROUP_THEME[group.key];
              return (
                <li key={group.key}>
                  <div className="mb-0.5 flex justify-between gap-2 text-[11px]">
                    <span className="min-w-0 truncate font-medium text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(group.label)}
                    </span>
                    <span className="shrink-0 tabular-nums font-semibold text-[#111111] dark:text-[#fafafa]">
                      {group.score}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#e5e7eb] dark:bg-[#27272a]">
                    <div
                      className={cn("h-full min-w-[4px] rounded-full", theme.bar)}
                      style={{ width: `${Math.max(group.score, 8)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[10px] text-[#9ca3af]">Nine groups total — open audit for the full grid.</p>
        </div>

        <div className={cn(panel, "border-amber-200/80 bg-amber-50/50 dark:border-amber-500/25 dark:bg-amber-950/20")}>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" {...lucideDefaults} />
            <p className="text-xs font-semibold text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Gaps to fix")}
            </p>
          </div>
          <ul className="mt-2.5 space-y-2">
            {gaps.map((line) => (
              <li
                key={line}
                className="text-[11px] leading-relaxed text-[#505b3b] dark:text-[#d4d4d8]"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>

        <Link
          href={ROUTES.scanner}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c4f542] px-4 py-3 text-sm font-semibold text-[#0a0a0a] shadow-[0_8px_24px_rgba(196,245,66,0.35)] transition hover:bg-[#b8eb38]"
        >
          {toHeadingCase("Open store scanner")}
          <ArrowUpRight className="h-4 w-4" {...lucideDefaults} />
        </Link>
      </div>
    </div>
  );
}