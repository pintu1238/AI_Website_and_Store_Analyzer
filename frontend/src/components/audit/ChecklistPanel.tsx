"use client";

import { LayoutGrid, List } from "lucide-react";

import { usePersistedItemViewMode } from "@/hooks/usePersistedItemViewMode";

import { FindingActions } from "@/components/examples/FindingActions";
import { toHeadingCase } from "@/lib/headingCase";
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

export type ItemViewMode = "list" | "cards";

type ChecklistPanelProps = {
  items: ChecklistRow[];
  presentCount?: number;
  totalCount?: number;
  /** Hide built-in summary line when parent shows counts in the header */
  showSummary?: boolean;
  /** When set, layout toggle is controlled by the parent (e.g. sync with findings). */
  viewMode?: ItemViewMode;
  onViewModeChange?: (mode: ItemViewMode) => void;
  /** Lime outline hover on each checklist row (category reports). */
  interactiveRows?: boolean;
};

export function ItemViewToggle({
  mode,
  onChange,
}: {
  mode: ItemViewMode;
  onChange: (mode: ItemViewMode) => void;
}) {
  const options: Array<{ id: ItemViewMode; label: string; Icon: typeof List }> = [
    { id: "list", label: "List", Icon: List },
    { id: "cards", label: "Cards", Icon: LayoutGrid },
  ];

  return (
    <div
      className="inline-flex rounded-full border border-[#e5e7eb] bg-[#f4f5f3] p-0.5 dark:border-[#3f3f46] dark:bg-[#141416]"
      role="group"
      aria-label="Layout"
    >
      {options.map((option) => {
        const active = mode === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition",
              active
                ? "bg-[#111111] text-[#c4f542] dark:bg-[#c4f542] dark:text-[#111111]"
                : "text-[#6b7280] hover:text-[#111111] dark:text-[#a1a1aa] dark:hover:text-[#fafafa]",
            )}
          >
            <option.Icon className="h-3.5 w-3.5" aria-hidden />
            {option.label}
          </button>
        );
      })}
    </div>
  );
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
  viewMode,
  onViewModeChange,
  interactiveRows = false,
}: ChecklistPanelProps) {
  const rowHover = interactiveRows ? "audit-outline-hover" : "";
  const [storedMode, setStoredMode] = usePersistedItemViewMode("list");
  const mode = viewMode ?? storedMode;
  const setMode = onViewModeChange ?? setStoredMode;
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
        <ul className="overflow-hidden rounded-[14px] border border-[#e8ebe4] bg-white dark:border-[#2a2a2a] dark:bg-[#141414]">
          {items.map((item) => (
            <li
              key={item.code}
              className={cn(
                rowHover,
                "flex flex-col items-start gap-3 border-b border-[#f3f4f6] px-4 py-3.5 last:border-b-0 dark:border-[#27272a] sm:flex-row sm:items-center sm:justify-between",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="inline-flex flex-wrap items-center gap-1.5">
                  <StatusChip present={item.present} />
                  <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                    {item.code}
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-[#6b7280]">
                    {item.marks.toFixed(1)} pts
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase(item.label)}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                  {item.present ? item.description : item.detail || item.description}
                </p>
              </div>
              <FindingActions code={item.code} className="shrink-0 self-start sm:self-auto" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <li
              key={item.code}
              className={cn(
                rowHover,
                "flex h-full flex-col rounded-2xl border border-[#e8ebe4] bg-white dark:border-[#333338] dark:bg-[#171717]",
              )}
            >
              <div className="flex h-full flex-col p-4">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <h3 className="text-sm font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                    {toHeadingCase(item.label)}
                  </h3>
                  <span className="ml-auto inline-flex items-center gap-1.5">
                    <StatusChip present={item.present} />
                    <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                      {item.code}
                    </span>
                  </span>
                </div>
                <span className="mt-2 text-[11px] font-semibold tabular-nums text-[#6b7280]">
                  {item.marks.toFixed(1)} pts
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
      )}
    </div>
  );
}
