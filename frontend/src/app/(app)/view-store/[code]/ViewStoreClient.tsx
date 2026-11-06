"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ReportShell } from "@/components/audit/reportChrome";
import {
  embedSrcForLink,
  getViewStoreEntry,
  isViewTemplateId,
  viewStoreHref,
  type ViewTemplateId,
} from "@/data/viewStores";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

type ViewStoreClientProps = {
  code: string;
  /** Prefer `template`; `store` accepted briefly for old bookmarks */
  initialTemplate?: string;
  /** Admin chrome — no customer Dashboard / History shell */
  admin?: boolean;
};

export function ViewStoreClient({
  code,
  initialTemplate,
  admin = false,
}: ViewStoreClientProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const entry = getViewStoreEntry(code);

  // Admin opened a customer View Store URL — keep them in admin chrome.
  useEffect(() => {
    if (admin || isLoading || user?.role !== "admin") return;
    const q = initialTemplate
      ? `?template=${encodeURIComponent(initialTemplate)}`
      : "";
    router.replace(`${ROUTES.adminViewStore}/${encodeURIComponent(code)}${q}`);
  }, [admin, code, initialTemplate, isLoading, router, user?.role]);

  const initialId: ViewTemplateId = useMemo(() => {
    if (initialTemplate && isViewTemplateId(initialTemplate)) {
      const hit = entry?.links.find((l) => l.templateId === initialTemplate);
      if (hit) return initialTemplate;
    }
    return entry?.links[0]?.templateId ?? "pulse";
  }, [entry, initialTemplate]);

  const [activeId, setActiveId] = useState<ViewTemplateId>(initialId);

  if (!admin && (isLoading || user?.role === "admin")) {
    return null;
  }

  if (!entry) {
    return (
      <ReportShell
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
          className="mt-4 inline-flex text-sm font-semibold text-[#111111] underline dark:text-[#fafafa]"
        >
          ← Back
        </button>
      </ReportShell>
    );
  }

  const active =
    entry.links.find((l) => l.templateId === activeId) ?? entry.links[0];
  const iframeSrc = active ? embedSrcForLink(active) : "";

  return (
    <ReportShell
      title={`View store · ${entry.label}`}
      description={
        entry.links.length === 1
          ? `${entry.links[0].templateName} demo — scrolls to this missing point.`
          : "Creatine, Ladies Clothes, and Earbuds demos for this checklist point — opens scrolled to the match."
      }
    >
      <div className="flex min-h-[calc(100dvh-8.5rem)] flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex min-h-8 w-fit items-center rounded-full border border-[var(--border)] px-3 text-[11px] font-semibold text-[var(--foreground)] hover:border-[#111111]"
          >
            ← Back
          </button>
          <p className="min-w-0 text-xs leading-5 text-[var(--muted)] sm:text-right">{active?.where}</p>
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
                    router.replace(
                      viewStoreHref(entry.code, link.templateId, { admin }),
                      { scroll: false },
                    );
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

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-[var(--border)] bg-white shadow-sm sm:rounded-2xl">
          {iframeSrc ? (
            <iframe
              key={iframeSrc}
              title={`${active.templateName} — ${entry.label}`}
              src={iframeSrc}
              className="h-[calc(100dvh-11.5rem)] min-h-[32rem] w-full bg-white sm:h-[min(78vh,900px)] lg:h-[min(82vh,960px)]"
            />
          ) : null}
        </div>
      </div>
    </ReportShell>
  );
}
