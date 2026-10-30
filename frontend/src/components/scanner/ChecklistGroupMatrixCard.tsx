"use client";

import { CHECKLIST_POINTS, type ChecklistGroup } from "@/constants/shopifyChecklist";
import type { AuditCategoryPreview } from "@/data/auditCategories";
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
    <article className="flex h-full min-h-0 flex-col overflow-hidden rounded-[1.5rem] border border-[#e5e7eb] bg-white shadow-[0_16px_40px_rgba(17,17,17,0.04)]">
      <header className="border-b border-[#e5e7eb] bg-[#111111] px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold tracking-tight text-white sm:text-[1.05rem]">
              {meta?.label ?? groupKey}
            </h3>
            <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#c8d4b8] sm:text-[13px]">
              {meta?.description}
            </p>
          </div>
          <span className="inline-flex shrink-0 rounded-full bg-[#c4f542] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#111111]">
            {points.length} · {meta?.weight}
          </span>
        </div>
      </header>

      <ol className="flex-1 divide-y divide-[#e5e7eb]">
        {points.map((point, index) => (
          <li
            key={point.code}
            className={cn(
              "group/item flex gap-3 px-4 py-3.5 transition-colors sm:px-5",
              "hover:bg-[#fafaf9]",
            )}
          >
            <span className="w-5 shrink-0 pt-0.5 text-right text-[11px] font-semibold tabular-nums text-[#9ca3af] group-hover/item:text-[#637a1c]">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1 border-l border-[#e5e7eb] pl-3 group-hover/item:border-[#c4f542]/50">
              <p className="text-[13px] font-semibold leading-snug text-[#111111]">{point.label}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#6b7280]">{point.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}