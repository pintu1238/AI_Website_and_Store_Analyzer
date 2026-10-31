import type { ReactNode } from "react";

import { FakeNav, StoreFrame } from "@/components/templates/TemplateChrome";

/** Shared PDP frame for trust / pdp templates. */
export function PdpShell({
  children,
  title = "Trail Soft Tee",
  price = "₹1,899",
  className,
}: {
  children: ReactNode;
  title?: string;
  price?: string;
  className?: string;
}) {
  return (
    <StoreFrame className={className}>
      <FakeNav />
      <div className="grid gap-0 sm:grid-cols-2">
        <div className="min-h-[160px] bg-gradient-to-br from-[#e5e7eb] to-[#cfd4ca]" />
        <div className="space-y-3 p-4">
          <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            Product page
          </p>
          <p className="text-base font-semibold text-[#111111]">{title}</p>
          <p className="text-sm text-[var(--muted)]">{price}</p>
          {children}
          <button
            type="button"
            className="w-full rounded-full bg-[#111111] py-2.5 text-sm font-semibold text-white"
          >
            Add to cart
          </button>
        </div>
      </div>
    </StoreFrame>
  );
}
