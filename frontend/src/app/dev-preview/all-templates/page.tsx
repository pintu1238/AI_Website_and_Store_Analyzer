"use client";

import { useMemo, useState } from "react";

import {
  EXAMPLE_STYLE_LABELS,
  getExampleCatalogStats,
  listExampleCatalogByGroup,
  type ExampleCatalogEntry,
} from "@/data/exampleTemplates";

const GROUP_TITLE: Record<string, string> = {
  sale_urgency: "Sale Urgency",
  stock_pressure: "Stock Pressure",
  buy_bar: "Buy Bar",
  social_proof: "Social Proof",
  brand_trust: "Brand Trust",
  product_clarity: "Product Clarity",
  product_education: "Product Education",
  discovery: "Discovery",
  checkout_ease: "Checkout Ease",
};

export default function AllTemplatesPublicPreviewPage() {
  const stats = useMemo(() => getExampleCatalogStats(), []);
  const byGroup = useMemo(() => listExampleCatalogByGroup(), []);
  const [filter, setFilter] = useState<string>("all");
  const [activeCode, setActiveCode] = useState<string | null>(null);

  const entries: ExampleCatalogEntry[] = useMemo(() => {
    const all = Object.values(byGroup).flat();
    if (filter === "all") return all;
    return byGroup[filter] ?? [];
  }, [byGroup, filter]);

  const focused = activeCode
    ? entries.find((e) => e.code === activeCode) ?? null
    : null;

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 border-b border-[var(--border)] pb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Dev preview · no login
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            All example templates
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
            {stats.templateCount}/{stats.expectedTemplates} · inspired by premium
            commerce, original compositions (Bold → App).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                "all",
                "sale_urgency",
                "stock_pressure",
                "buy_bar",
                "social_proof",
                "brand_trust",
                "product_clarity",
                "product_education",
                "discovery",
                "checkout_ease",
              ] as const
            ).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setFilter(g);
                  setActiveCode(null);
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                  filter === g
                    ? "bg-[#111] text-[var(--lime)]"
                    : "border border-[var(--border)] bg-white text-[var(--muted)]"
                }`}
              >
                {g === "all" ? "All" : GROUP_TITLE[g]}
              </button>
            ))}
          </div>
        </header>

        {!focused ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {entries.map((entry) => (
              <li key={entry.code}>
                <button
                  type="button"
                  onClick={() => setActiveCode(entry.code)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-left transition hover:border-[#111]"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    {GROUP_TITLE[entry.group] ?? entry.group}
                  </p>
                  <p className="text-sm font-semibold">{entry.label}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {entry.placement.summary}
                  </p>
                  <p className="mt-2 flex flex-wrap gap-1">
                    {entry.templates.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[var(--muted)]"
                      >
                        {EXAMPLE_STYLE_LABELS[t.style]}
                      </span>
                    ))}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <section>
            <button
              type="button"
              onClick={() => setActiveCode(null)}
              className="mb-4 text-xs font-semibold text-[var(--muted)] underline underline-offset-2"
            >
              ← Back to list
            </button>
            <h2 className="text-lg font-semibold">{focused.label}</h2>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              {focused.placement.summary}
            </p>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {focused.templates.map((t) => {
                const Preview = t.Preview;
                return (
                  <article
                    key={t.id}
                    className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm"
                  >
                    <div className="border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                        {EXAMPLE_STYLE_LABELS[t.style]}
                      </p>
                      <p className="text-sm font-semibold">{t.title}</p>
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
        )}
      </div>
    </main>
  );
}
