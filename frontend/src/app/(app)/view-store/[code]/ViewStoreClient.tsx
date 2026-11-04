"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import {
  embedSrcForLink,
  getViewStoreEntry,
  isViewTemplateId,
  viewStoreHref,
  type ViewTemplateId,
} from "@/data/viewStores";
import { cn } from "@/lib/utils";

type ViewStoreClientProps = {
  code: string;
  /** Prefer `template`; `store` accepted briefly for old bookmarks */
  initialTemplate?: string;
};

export function ViewStoreClient({
  code,
  initialTemplate,
}: ViewStoreClientProps) {
  const router = useRouter();
  const entry = getViewStoreEntry(code);

  const initialId: ViewTemplateId = useMemo(() => {
    if (initialTemplate && isViewTemplateId(initialTemplate)) {
      const hit = entry?.links.find((l) => l.templateId === initialTemplate);
      if (hit) return initialTemplate;
    }
    return entry?.links[0]?.templateId ?? "pulse";
  }, [entry, initialTemplate]);

  const [activeId, setActiveId] = useState<ViewTemplateId>(initialId);

  if (!entry) {
    return (
      <AppShell
        title="View store"
        description="No demo template mapped for this checklist point."
      >
        <p className="text-sm text-[var(--muted)]">
          No HTML demo covers{" "}
          <span className="font-mono text-[var(--foreground)]">{code}</span>{" "}
          yet.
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
    entry.links.find((l) => l.templateId === activeId) ?? entry.links[0];
  const iframeSrc = active ? embedSrcForLink(active) : "";

  return (
    <AppShell
      title={`View store · ${entry.label}`}
      description={
        entry.links.length === 1
          ? `${entry.links[0].templateName} demo — scrolls to this missing point.`
          : "Pulse, Velora, and Auraflow demos for this checklist point — opens scrolled to the match."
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
            aria-label="Demo templates with this section"
            className="flex flex-wrap gap-2"
          >
            {entry.links.map((link) => {
              const selected = link.templateId === active.templateId;
              return (
                <button
                  key={link.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveId(link.templateId);
                    router.replace(viewStoreHref(entry.code, link.templateId), {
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
                  {link.templateName}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] font-semibold text-[var(--foreground)]">
            {active.templateName}
          </p>
        )}

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm">
          {iframeSrc ? (
            <iframe
              key={iframeSrc}
              title={`${active.templateName} — ${entry.label}`}
              src={iframeSrc}
              className="h-[min(78vh,900px)] w-full bg-white"
            />
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
