"use client";

import { LayoutGrid, List } from "lucide-react";

import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export type ListCardsViewMode = "list" | "cards";

type ListCardsViewToggleProps = {
  mode: ListCardsViewMode;
  onChange: (mode: ListCardsViewMode) => void;
  /** Accessible name for the control group */
  label?: string;
  /** Compact sizing (audit overview headers) */
  size?: "default" | "compact";
  className?: string;
};

const shellClass =
  "group/list-cards inline-flex items-center rounded-full border border-[#e5e7eb] bg-[#f4f5f3] p-0.5 shadow-sm transition-[border-color,box-shadow,background-color,transform] duration-300 hover:border-[#c4f542]/55 hover:bg-[#eef6c4]/50 hover:shadow-[0_6px_20px_rgba(196,245,66,0.18)] dark:border-[#3f3f46] dark:bg-[#141416] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] dark:hover:border-[#c4f542]/45 dark:hover:bg-[#1c1f14] dark:hover:shadow-[0_6px_22px_rgba(196,245,66,0.14)]";

const btnBase =
  "group/btn relative inline-flex h-8 items-center rounded-full font-semibold transition-[transform,background-color,color,box-shadow] duration-200 hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/55 focus-visible:ring-offset-1 focus-visible:ring-offset-[#f4f5f3] dark:focus-visible:ring-offset-[#141416]";

const btnActive =
  "bg-[#c4f542] text-[#111111] shadow-[0_2px_8px_rgba(196,245,66,0.35)] hover:bg-[#d4ff5e] hover:shadow-[0_6px_18px_rgba(196,245,66,0.45)] dark:bg-[#c4f542] dark:text-[#111111] dark:hover:bg-[#d9f99d] dark:hover:shadow-[0_6px_20px_rgba(196,245,66,0.4)]";

const btnInactive =
  "bg-transparent text-[#6b7280] hover:bg-[#eef6c4]/90 hover:text-[#111111] hover:shadow-[0_2px_10px_rgba(196,245,66,0.12)] dark:text-[#d4d4d8] dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a] dark:hover:shadow-[0_4px_14px_rgba(196,245,66,0.1)]";

const iconClass =
  "h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover/btn:scale-110";

export function ListCardsViewToggle({
  mode,
  onChange,
  label = "Layout",
  size = "default",
  className,
}: ListCardsViewToggleProps) {
  const options: Array<{ id: ListCardsViewMode; label: string; Icon: typeof List }> = [
    { id: "list", label: toHeadingCase("List"), Icon: List },
    { id: "cards", label: toHeadingCase("Cards"), Icon: LayoutGrid },
  ];

  const gap = size === "compact" ? "gap-0.5" : "gap-0.5";
  const btnPad = size === "compact" ? "gap-1 px-2.5 text-[11px] font-bold" : "gap-1.5 px-3 text-xs";

  return (
    <div className={cn(shellClass, gap, className)} role="group" aria-label={label}>
      {options.map((option) => {
        const active = mode === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(btnBase, btnPad, active ? btnActive : btnInactive)}
          >
            <option.Icon className={iconClass} aria-hidden />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}