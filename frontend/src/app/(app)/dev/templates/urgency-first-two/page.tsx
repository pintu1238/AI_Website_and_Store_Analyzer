"use client";

import { useMemo, useState } from "react";

import { ExampleModal } from "@/components/examples/ExampleModal";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import {
  EXAMPLE_STYLE_LABELS,
  getExampleEntry,
  type ExampleCatalogEntry,
} from "@/data/exampleTemplates";

const CODES = ["announcement_countdown", "limited_time_offer"] as const;

export default function UrgencyFirstTwoPreviewPage() {
  const entries = useMemo(
    () =>
      CODES.map((code) => getExampleEntry(code)).filter(
        (e): e is ExampleCatalogEntry => Boolean(e),
      ),
    [],
  );
  const [active, setActive] = useState<ExampleCatalogEntry | null>(null);

  return (
    <AppShell
      title="Urgency — first 2 points"
      description="COREPULSE + AURAFLOW inspired · 5 unique layouts each."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <Button href={ROUTES.dashboard} variant="secondary" size="sm">
          Dashboard
        </Button>
        <Button href="/dev/templates" variant="secondary" size="sm">
          Full gallery
        </Button>
      </div>

      <div className="space-y-8">
        {entries.map((entry) => (
          <section key={entry.code}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[var(--foreground)]">
                  {entry.label}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {entry.placement.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActive(entry)}
                className="cursor-pointer rounded-full bg-[#111] px-3 py-1.5 text-[11px] font-semibold text-[var(--lime)]"
              >
                Open all styles
              </button>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {entry.templates.map((t) => {
                const Preview = t.Preview;
                return (
                  <div
                    key={t.id}
                    className="overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--background)]"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                          {EXAMPLE_STYLE_LABELS[t.style]}
                        </p>
                        <p className="text-xs font-semibold text-[var(--foreground)]">
                          {t.title}
                        </p>
                      </div>
                    </div>
                    <div className="p-3">{Preview ? <Preview /> : null}</div>
                    <p className="border-t border-[var(--border)] px-3 py-2 text-[11px] text-[var(--muted)]">
                      {t.pitch}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {active ? (
        <ExampleModal entry={active} open onClose={() => setActive(null)} />
      ) : null}
    </AppShell>
  );
}
