"use client";

import { CHECKLIST_POINTS, type ChecklistGroup } from "@/constants/shopifyChecklist";
import type { AuditCategoryPreview } from "@/data/auditCategories";
import { scannerTheme } from "@/components/scanner/scannerTheme";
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
    <article className={scannerTheme.matrixCard}>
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
          <span className="inline-flex shrink-0 rounded-full border border-[#c4f542]/45 bg-[#c4f542] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#0a0a0a] dark:border-transparent">
            {points.length} · {meta?.weight}
          </span>
        </div>
      </header>

      <ol className="flex-1 divide-y divide-[#e5e7eb] bg-white dark:divide-[#333338] dark:bg-[#18181b]">
        {points.map((point, index) => (
          <li
            key={point.code}
            className={cn(
              "group/item flex gap-3 px-4 py-3.5 transition-colors sm:px-5",
              "hover:bg-[#fafaf9] dark:hover:bg-[#1c1c1f]",
            )}
          >
            <span className="w-5 shrink-0 pt-0.5 text-right text-[11px] font-semibold tabular-nums text-[#9ca3af] group-hover/item:text-[#637a1c] dark:text-[#71717a] dark:group-hover/item:text-[#c4f542]">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1 border-l border-[#e5e7eb] pl-3 group-hover/item:border-[#c4f542]/50 dark:border-[#333338]">
              <p className="text-[13px] font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                {point.label}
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