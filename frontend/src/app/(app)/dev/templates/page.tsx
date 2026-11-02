"use client";

import { useMemo, useState } from "react";

import { ExampleModal } from "@/components/examples/ExampleModal";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import {
  EXAMPLE_STYLE_LABELS,
  getExampleCatalogStats,
  listExampleCatalogByGroup,
  type ExampleCatalogEntry,
} from "@/data/exampleTemplates";

const GROUP_TITLE: Record<string, string> = {
  urgency: "Urgency",
  trust: "Trust",
  pdp: "Product page",
  cart: "Site & cart",
};

export default function ExampleTemplatesGalleryPage() {
  const stats = useMemo(() => getExampleCatalogStats(), []);
  const byGroup = useMemo(() => listExampleCatalogByGroup(), []);
  const [active, setActive] = useState<ExampleCatalogEntry | null>(null);

  return (
    <AppShell
      title="Example templates"
      description="Day 11–12 gallery — all 23 checklist points × 5 styles."
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button href={ROUTES.dashboard} variant="secondary" size="sm">
          Back to dashboard
        </Button>
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            stats.complete
              ? "bg-[#111111] text-[var(--lime)]"
              : "bg-[var(--surface)] text-[var(--muted)]"
          }`}
        >
          {stats.templateCount}/{stats.expectedTemplates} templates ·{" "}
          {stats.codes}/{stats.expectedCodes} codes
          {stats.complete ? " · complete" : " · gaps"}
        </span>
      </div>

      {!stats.complete && stats.incomplete.length > 0 ? (
        <p className="mb-4 rounded-[10px] border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Incomplete: {stats.incomplete.join(", ")}
        </p>
      ) : null}

      <div className="space-y-8">
        {Object.entries(byGroup).map(([group, entries]) => (
          <section key={group}>
            <h2 className="text-sm font-semibold text-[var(--foreground)]">
              {GROUP_TITLE[group] ?? group}{" "}
              <span className="font-normal text-[var(--muted)]">
                ({entries.length} points · {entries.reduce((n, e) => n + e.templates.length, 0)}{" "}
                templates)
              </span>
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {entries.map((entry) => (
                <li
                  key={entry.code}
                  className="rounded-[10px] border border-[var(--border)] bg-[var(--background)] px-4 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)]">
                        {entry.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                        {entry.placement.summary}
                      </p>
                      <p className="mt-2 flex flex-wrap gap-1">
                        {entry.templates.map((t) => (
                          <span
                            key={t.id}
                            className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
                          >
                            {EXAMPLE_STYLE_LABELS[t.style]}
                          </span>
                        ))}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActive(entry)}
                      className="shrink-0 cursor-pointer rounded-full bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-[var(--lime)]"
                    >
                      Open
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {active ? (
        <ExampleModal
          entry={active}
          open
          onClose={() => setActive(null)}
        />
      ) : null}
    </AppShell>
  );
}
