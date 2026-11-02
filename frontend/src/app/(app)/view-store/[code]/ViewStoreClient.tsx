"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import {
  embedSrcForLink,
  getViewStoreEntry,
  isViewStoreId,
  viewStoreHref,
  type ViewStoreId,
} from "@/data/viewStores";
import { cn } from "@/lib/utils";

type ViewStoreClientProps = {
  code: string;
  initialStore?: string;
};

export function ViewStoreClient({ code, initialStore }: ViewStoreClientProps) {
  const router = useRouter();
  const entry = getViewStoreEntry(code);

  const initialId: ViewStoreId = useMemo(() => {
    if (initialStore && isViewStoreId(initialStore)) {
      const hit = entry?.links.find((l) => l.storeId === initialStore);
      if (hit) return initialStore;
    }
    return entry?.links[0]?.storeId ?? "corepulse";
  }, [entry, initialStore]);

  const [activeStore, setActiveStore] = useState<ViewStoreId>(initialId);

  if (!entry) {
    return (
      <AppShell
        title="View store"
        description="This section is not on either demo store."
      >
        <p className="text-sm text-[var(--muted)]">
          Neither COREPULSE (creatine) nor AURAFLOW (earbuds) has{" "}
          <span className="font-mono text-[var(--foreground)]">{code}</span>{" "}
          — so no store is shown here.
        </p>
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-4 inline-flex text-sm font-semibold text-[#111111] underline"
        >
          ← Back
        </button>
      </AppShell>
    );
  }

  const active =
    entry.links.find((l) => l.storeId === activeStore) ?? entry.links[0];
  const iframeSrc = active ? embedSrcForLink(active) : "";

  return (
    <AppShell
      title={`View store · ${entry.label}`}
      description={
        entry.links.length === 1
          ? `Only ${entry.links[0].storeName} has this section — opens scrolled to it.`
          : "Only stores that have this section — opens scrolled to the match."
      }
    >
      <div className="flex min-h-[calc(100vh-11rem)] flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex min-h-8 items-center rounded-full border border-[var(--border)] px-3 text-[11px] font-semibold text-[var(--foreground)] hover:border-[#111111]"
          >
            ← Back
          </button>
          <p className="text-xs text-[var(--muted)]">{active?.where}</p>
        </div>

        {entry.links.length > 1 ? (
          <div
            role="tablist"
            aria-label="Live stores with this section"
            className="flex flex-wrap gap-2"
          >
            {entry.links.map((link) => {
              const selected = link.storeId === active.storeId;
              return (
                <button
                  key={link.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveStore(link.storeId);
                    router.replace(viewStoreHref(entry.code, link.storeId), {
                      scroll: false,
                    });
                  }}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-[12px] font-semibold transition",
                    selected
                      ? "border-[#111111] bg-[#111111] text-[var(--lime)]"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[#111111]",
                  )}
                >
                  {link.storeName}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] font-semibold text-[var(--foreground)]">
            {active.storeName}
          </p>
        )}

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm">
          {iframeSrc ? (
            <iframe
              key={iframeSrc}
              title={`${active.storeName} — ${entry.label}`}
              src={iframeSrc}
              className="h-[min(78vh,900px)] w-full bg-white"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
