import type { ReactNode } from "react";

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
        "overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-sm",
        className,
      )}
    >
      <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:px-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Example template · {code}
        </p>
        <h3 className="mt-1 text-base font-semibold text-[var(--foreground)]">
          {title}
        </h3>
        <p className="mt-1 text-sm text-[var(--muted)]">{blurb}</p>
      </div>
      <div className="bg-[#eceee9] p-3 sm:p-4">{children}</div>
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
        className,
      )}
    >
      {children}
    </div>
  );
}

export function FakeNav() {
  return (
    <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
      <div className="h-3 w-24 rounded bg-[#111111]" />
      <div className="hidden gap-4 sm:flex">
        {["Shop", "Best sellers", "About"].map((l) => (
          <span key={l} className="text-xs text-[var(--muted)]">
            {l}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <span className="h-3 w-3 rounded-full bg-[#111111]/15" />
        <span className="h-3 w-3 rounded-full bg-[#111111]/15" />
      </div>
    </div>
  );
}
