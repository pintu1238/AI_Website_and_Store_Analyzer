"use client";

import { useMemo } from "react";

import {
  EXAMPLE_STYLE_LABELS,
  getExampleEntry,
  type ExampleCatalogEntry,
} from "@/data/exampleTemplates";

const CODES = ["announcement_countdown", "limited_time_offer"] as const;

export default function UrgencyFirstTwoPublicPreviewPage() {
  const entries = useMemo(
    () =>
      CODES.map((code) => getExampleEntry(code)).filter(
        (e): e is ExampleCatalogEntry => Boolean(e),
      ),
    [],
  );

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 border-b border-[var(--border)] pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Dev preview · no login
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Urgency — first 2 points
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
            COREPULSE + AURAFLOW inspired · 5 unique layouts each (Bold → App).
          </p>
        </header>

        <div className="space-y-12">
          {entries.map((entry) => (
            <section key={entry.code} id={entry.code}>
              <div className="mb-4">
                <h2 className="text-lg font-semibold">{entry.label}</h2>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {entry.placement.summary}
                </p>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {entry.templates.map((t) => {
                  const Preview = t.Preview;
                  return (
                    <article
                      key={t.id}
                      className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm"
                    >
                      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                            {EXAMPLE_STYLE_LABELS[t.style]}
                          </p>
                          <p className="text-sm font-semibold">{t.title}</p>
                        </div>
                      </div>
                      <div className="bg-[#f6f6f4] p-3">
                        {Preview ? <Preview /> : null}
                      </div>
                      <p className="border-t border-[var(--border)] px-3 py-2 text-[11px] text-[var(--muted)]">
                        {t.pitch}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
