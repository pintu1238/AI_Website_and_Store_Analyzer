"use client";

import { CHECKLIST_POINTS, type ChecklistGroup } from "@/constants/shopifyChecklist";
import type { AuditCategoryPreview } from "@/data/auditCategories";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export function ChecklistGroupMatrixCard({
  groupKey,
  meta,
}: {
  groupKey: ChecklistGroup;
  meta: AuditCategoryPreview | undefined;
}) {
  const points = CHECKLIST_POINTS.filter((p) => p.group === groupKey);

  return (
    <article
      className={cn(
        scannerTheme.matrixCard,
        "group/matrix-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:shadow-[0_16px_40px_rgba(17,17,17,0.1)] dark:hover:border-[rgba(196,245,66,0.3)] dark:hover:shadow-[0_18px_44px_rgba(0,0,0,0.55)]",
      )}
    >
      <header className={scannerTheme.matrixHeader}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={cn("text-base tracking-tight sm:text-[1.05rem]", scannerTheme.title)}>
              {meta?.label ?? groupKey}
            </h3>
            <p className={cn("mt-1 line-clamp-2 text-[12px] leading-relaxed sm:text-[13px]", scannerTheme.body)}>
              {meta?.description}
            </p>
          </div>
          <span className="inline-flex shrink-0 rounded-full border border-[#c4f542]/45 bg-[#c4f542] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#0a0a0a] transition-[transform,box-shadow] duration-200 group-hover/matrix-card:scale-105 group-hover/matrix-card:shadow-[0_4px_14px_rgba(196,245,66,0.3)] dark:border-transparent">
            {points.length} · {meta?.weight}
          </span>
        </div>
      </header>

      <ol className="flex-1 divide-y divide-[#e5e7eb] bg-white dark:divide-[#3f3f46] dark:bg-[#1c1c1f]">
        {points.map((point, index) => (
          <li
            key={point.code}
            className={cn(
              "group/item flex gap-3 px-4 py-3.5 transition-[transform,background-color] duration-200 sm:px-5",
              "hover:-translate-y-px hover:bg-[#fafaf9] hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.12)] dark:hover:bg-[#26262a]",
            )}
          >
            <span className="w-5 shrink-0 pt-0.5 text-right text-[11px] font-semibold tabular-nums text-[#9ca3af] dark:text-[#71717a]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1 border-l border-[#e5e7eb] pl-3 dark:border-[#3f3f46]">
              <p className="text-[13px] font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase(point.label)}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#6b7280] dark:text-[#d4d4d8]">
                {point.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}