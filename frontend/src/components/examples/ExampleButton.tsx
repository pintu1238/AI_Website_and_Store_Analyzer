"use client";

import { useState } from "react";

import {
  exampleButtonVisible,
  getExampleEntry,
  hasExampleTemplates,
} from "@/data/exampleTemplates";
import { cn } from "@/lib/utils";

import { ExampleModal } from "./ExampleModal";

type ExampleButtonProps = {
  code?: string | null;
  className?: string;
  /** Stop parent row click (accordion) from firing */
  stopPropagation?: boolean;
};

export function ExampleButton({
  code,
  className,
  stopPropagation = true,
}: ExampleButtonProps) {
  const [open, setOpen] = useState(false);
  const entry = getExampleEntry(code);

  if (!exampleButtonVisible(code) || !entry) {
    return null;
  }

  const ready = hasExampleTemplates(code);
  const label = ready ? "Example" : "Example · soon";

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${entry.label}`}
        onClick={(e) => {
          if (stopPropagation) {
            e.stopPropagation();
            e.preventDefault();
          }
          setOpen(true);
        }}
        className={cn(
          "inline-flex h-9 min-h-9 w-fit max-w-full shrink-0 cursor-pointer items-center self-start rounded-full border px-4 py-2 text-[13px] font-semibold leading-none transition-[transform,background-color,border-color,box-shadow,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/55 focus-visible:ring-offset-1 focus-visible:ring-offset-[#f4f5f3] dark:focus-visible:ring-offset-[#0a0a0a]",
          ready
            ? "border-[#111111] bg-[#111111] text-[#c4f542] hover:-translate-y-0.5 hover:border-[#c4f542]/70 hover:bg-[#1a1c14] hover:text-[#e8ff9a] hover:shadow-[0_6px_22px_rgba(196,245,66,0.35)] active:translate-y-0 active:shadow-[0_2px_10px_rgba(196,245,66,0.2)] dark:border-[#3f3f46] dark:bg-[#141416] dark:hover:border-[#c4f542]/60 dark:hover:bg-[#1c2014] dark:hover:shadow-[0_8px_26px_rgba(196,245,66,0.28)]"
            : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:-translate-y-px hover:border-[#111111]/40 hover:bg-[#f4f5f3] hover:text-[var(--foreground)] hover:shadow-sm dark:hover:bg-[#1f1f22]",
          className,
        )}
      >
        {label}
      </button>
      <ExampleModal entry={entry} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
