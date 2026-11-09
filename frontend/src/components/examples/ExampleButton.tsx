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
          "inline-flex h-9 min-h-9 w-fit max-w-full shrink-0 cursor-pointer items-center self-start rounded-full border px-4 py-2 text-[13px] font-semibold leading-none transition",
          ready
            ? "border-[#111111] bg-[#111111] text-[var(--lime)] hover:bg-[#222]"
            : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:border-[#111111]/40 hover:text-[var(--foreground)]",
          className,
        )}
      >
        {label}
      </button>
      <ExampleModal entry={entry} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
