import type { ReactNode } from "react";

import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export function TemplateChrome({
  code,
  title,
  blurb,
  children,
  className,
}: {
  code: string;
  title: string;
  blurb: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-sm dark:border-[#333338] dark:bg-[#141416] dark:shadow-none",
        className,
      )}
    >
      <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 dark:border-[#333338] dark:bg-[#1c1c1f] sm:px-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] dark:text-[#d4d4d8]">
          Example template · {code}
        </p>
        <h3 className="mt-1 text-base font-semibold text-[var(--foreground)] dark:text-[#fafafa]">
          {toHeadingCase(title)}
        </h3>
        <p className="mt-1 text-sm text-[var(--muted)] dark:text-[#a1a1aa]">{blurb}</p>
      </div>
      <div className="bg-[#eceee9] p-3 dark:bg-[#0a0a0a] sm:p-4">{children}</div>
    </div>
  );
}

export function StoreFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[#d5d8d1] bg-white shadow-[0_12px_40px_rgba(17,17,17,0.08)]",
        "dark:border-[#3f3f46] dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function FakeNav() {
  return (
    <div className="flex items-center justify-between border-b border-[var(--border)] bg-white px-4 py-3 dark:border-[#333338] dark:bg-[#1c1c1f]">
      <div className="h-3 w-24 rounded bg-[#111111] dark:bg-[#c4f542]" />
      <div className="hidden gap-4 sm:flex">
        {["Shop", "Best sellers", "About"].map((l) => (
          <span key={l} className="text-xs text-[#6b7280] dark:text-[#d4d4d8]">
            {l}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <span className="h-3 w-3 rounded-full bg-[#111111]/15 dark:bg-[#52525b]" />
        <span className="h-3 w-3 rounded-full bg-[#111111]/15 dark:bg-[#52525b]" />
      </div>
    </div>
  );
}
