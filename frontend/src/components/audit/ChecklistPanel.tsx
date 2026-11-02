"use client";

import { FindingActions } from "@/components/examples/FindingActions";
import { cn } from "@/lib/utils";

export type ChecklistRow = {
  code: string;
  label: string;
  present: boolean;
  description: string;
  marks: number;
  finding_code?: string | null;
  detail?: string | null;
};

type ChecklistPanelProps = {
  items: ChecklistRow[];
  presentCount?: number;
  totalCount?: number;
  /** Hide built-in summary line when parent shows counts in the header */
  showSummary?: boolean;
};

export function ChecklistPanel({
  items,
  presentCount,
  totalCount,
  showSummary = true,
}: ChecklistPanelProps) {
  const present =
    presentCount ?? items.filter((item) => item.present).length;
  const total = totalCount ?? items.length;

  if (items.length === 0) {
    return (
      <p className="text-sm text-[var(--muted)]">
        No checklist points for this group.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {showSummary ? (
        <p className="text-sm text-[#6b7280]">
          Checklist{" "}
          <span className="font-semibold text-[#111111]">
            {present}/{total}
          </span>{" "}
          present
        </p>
      ) : null}
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item, index) => (
          <li
            key={item.code}
            className="checklist-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8ebe4] bg-white dark:border-[#333338] dark:bg-[#18181b]"
            style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
          >
            <span
              className={cn(
                "absolute inset-x-0 top-0 h-1 origin-left transition-all duration-300 group-hover:h-1.5",
                item.present ? "bg-[#84cc16]" : "bg-[#e11d48]",
              )}
              aria-hidden
            />
            <div
              className={cn(
                "pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100",
                item.present ? "bg-[#c4f542]/40" : "bg-[#fb7185]/30",
              )}
              aria-hidden
            />
            <div className="relative flex h-full flex-col p-4 pt-5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                    item.present
                      ? "bg-[#ecfccb] text-[#3f6212] dark:bg-[#1a220f] dark:text-[#d9f99d]"
                      : "bg-[#fff1f2] text-[#be123c] dark:bg-[#2a1218] dark:text-[#fda4af]",
                  )}
                >
                  {item.present ? "Present" : "Missing"}
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-[#6b7280]">
                  {item.marks.toFixed(1)} pts
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#111111]">
                {item.label}
              </h3>
              <span className="mt-2 w-fit rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                {item.code}
              </span>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-[#6b7280]">
                {item.present ? item.description : item.detail || item.description}
              </p>
              <div className="mt-4 border-t border-[#f0f1ef] pt-3 dark:border-[#333338]">
                <FindingActions code={item.code} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
