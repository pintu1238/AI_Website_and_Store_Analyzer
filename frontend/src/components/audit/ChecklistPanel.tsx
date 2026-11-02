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
};

export function ChecklistPanel({
  items,
  presentCount,
  totalCount,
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
      <p className="text-sm text-[var(--muted)]">
        Checklist{" "}
        <span className="font-semibold text-[var(--foreground)]">
          {present}/{total}
        </span>{" "}
        present
      </p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.code}
            className={cn(
              "rounded-xl border px-4 py-3",
              item.present
                ? "border-[#c4f542]/35 bg-[#eef6c4]/70"
                : "border-[var(--border)] bg-[var(--surface)]",
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  item.present
                    ? "bg-[#111111] text-[#c4f542]"
                    : "bg-[var(--background)] text-[var(--muted)] ring-1 ring-[var(--border)]",
                )}
                aria-label={item.present ? "Present" : "Missing"}
              >
                {item.present ? "✓" : "✗"}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {item.label}
                  </p>
                  <span className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
                    {item.present ? "Present" : "Missing"} ·{" "}
                    {item.marks.toFixed(1)} pts
                  </span>
                  <FindingActions code={item.code} className="ml-auto sm:ml-0" />
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {item.present
                    ? item.description
                    : item.detail || item.description}
                </p>
                {!item.present && item.finding_code ? (
                  <p className="mt-1 text-[10px] text-[var(--muted)]">
                    {item.finding_code}
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
