"use client";

import { useState } from "react";

import { FindingActions } from "@/components/examples/FindingActions";
import {
  ListCardsViewToggle,
  type ListCardsViewMode,
} from "@/components/audit/ListCardsViewToggle";
import { formatAuditNarrative } from "@/lib/headingCase";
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

export type ItemViewMode = ListCardsViewMode;

type ChecklistPanelProps = {
  items: ChecklistRow[];
  presentCount?: number;
  totalCount?: number;
  /** Hide built-in summary line when parent shows counts in the header */
  showSummary?: boolean;
};

export function ItemViewToggle({
  mode,
  onChange,
}: {
  mode: ItemViewMode;
  onChange: (mode: ItemViewMode) => void;
}) {
  return <ListCardsViewToggle mode={mode} onChange={onChange} label="Layout" />;
}

function StatusChip({ present }: { present: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        present
          ? "bg-[#ecfccb] text-[#3f6212] dark:bg-[#1a220f] dark:text-[#d9f99d]"
          : "bg-[#fff1f2] text-[#be123c] dark:bg-[#2a1218] dark:text-[#fda4af]",
      )}
    >
      {present ? "Present" : "Missing"}
    </span>
  );
}

export function ChecklistPanel({
  items,
  presentCount,
  totalCount,
  showSummary = true,
}: ChecklistPanelProps) {
  const [mode, setMode] = useState<ItemViewMode>("list");
  const present = presentCount ?? items.filter((item) => item.present).length;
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        {showSummary ? (
          <p className="text-sm text-[#6b7280]">
            Checklist{" "}
            <span className="font-semibold text-[#111111]">
              {present}/{total}
            </span>{" "}
            present
          </p>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9ca3af] dark:text-[#71717a]">
            {total} {total === 1 ? "point" : "points"}
          </span>
        )}
        <ItemViewToggle mode={mode} onChange={setMode} />
      </div>

      {mode === "list" ? (
        <ul className="overflow-hidden rounded-[14px] border border-[#e8ebe4] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#c4f542]/30 hover:shadow-[0_8px_24px_rgba(17,17,17,0.06)] dark:border-[#2a2a2a] dark:bg-[#141414] dark:hover:border-[#c4f542]/25 dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
          {items.map((item) => (
            <li
              key={item.code}
              className="group flex flex-col items-start gap-3 border-b border-[#f3f4f6] px-4 py-3.5 transition-[background-color] duration-300 last:border-b-0 hover:bg-[#fcfef6]/80 dark:border-[#27272a] dark:hover:bg-[#1a1c1a] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusChip present={item.present} />
                  <h3 className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:text-[#fafafa] dark:group-hover:text-[#d9f99d]">
                    {formatAuditNarrative(item.label)}
                  </h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                  <span className="font-mono text-[10px] text-[#9ca3af] dark:text-[#71717a]">
                    {item.code}
                  </span>
                  {" · "}
                  {formatAuditNarrative(
                    item.present ? item.description : item.detail || item.description,
                  )}
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 sm:w-auto sm:justify-start sm:gap-3">
                <span className="text-[11px] font-semibold tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">
                  {item.marks.toFixed(1)} pts
                </span>
                <FindingActions code={item.code} className="self-center" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <li
              key={item.code}
              className="group flex h-full flex-col rounded-2xl border border-[#e8ebe4] bg-white transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[#c4f542]/35 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
            >
              <div className="flex h-full flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <StatusChip present={item.present} />
                  <span className="text-[11px] font-semibold tabular-nums text-[#6b7280]">
                    {item.marks.toFixed(1)} pts
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:text-[#fafafa] dark:group-hover:text-[#d9f99d]">
                  {formatAuditNarrative(item.label)}
                </h3>
                <span className="mt-2 w-fit rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                  {item.code}
                </span>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#6b7280]">
                  {formatAuditNarrative(
                    item.present ? item.description : item.detail || item.description,
                  )}
                </p>
                <div className="mt-4 border-t border-[#f0f1ef] pt-3 dark:border-[#333338]">
                  <FindingActions code={item.code} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
