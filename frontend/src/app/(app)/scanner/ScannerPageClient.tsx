"use client";

import { Suspense } from "react";

import { IconScanner } from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";

export default function ScannerPageClient() {
  return (
  <AppShell
    title="Store scanner"
    description="Submit a public Shopify store URL for a conversion checklist audit"
  >
    <section className="dash-in relative overflow-hidden border border-[#1b211814] bg-white px-5 py-6 sm:px-8 sm:py-7">
      <div className="pointer-events-none absolute -right-16 top-0 h-40 w-40 rounded-full bg-[#c8f542]/25 blur-3xl" />
      <div className="relative flex flex-wrap items-start gap-4">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#505b3b] text-[#f7f9f4]">
          <IconScanner className="h-6 w-6" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#637a1c]">
            Conversion checklist
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2118] sm:text-[2.1rem]">
            Scan a storefront
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#687064]">
            {CHECKLIST_TOTAL_POINTS} detectors across urgency, trust, product page, and cart groups.
            Live progress, then pass/fail reports you can share with merchandising.
          </p>
        </div>
      </div>
    </section>

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.75fr]">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-[#1b211814] bg-white p-6 text-sm text-[#687064]">
            Loading scanner…
          </div>
        }
      >
        <ScannerPanel />
      </Suspense>

      <aside className="dash-in dash-d2 space-y-6 border border-[#1b211814] bg-white p-6 sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">Score preview</p>
          <div className="mt-4 flex justify-center">
            <ScoreRing
              size="sm"
              label="Checklist score"
              preview
              caption={`Out of 100 · ${CHECKLIST_TOTAL_POINTS} points`}
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">Check groups</p>
          <ul className="mt-3 space-y-2">
            {AUDIT_CATEGORY_PREVIEWS.map((group) => (
              <li
                key={group.key}
                className="rounded-xl border border-[#1b211814] bg-[#f7f9f4]/80 px-3 py-2 text-sm"
              >
                <span className="font-medium text-[#1b2118]">{group.label}</span>
                <span className="text-[#687064]"> · {group.weight}</span>
              </li>
            ))}
          </ul>
        </div>

        <ul className="space-y-2 text-sm text-[#687064]">
          <li>Prioritize home, product, and cart templates</li>
          <li>Findings include fix hints per checklist item</li>
          <li>Save stores under Reports for repeat scans</li>
        </ul>
      </aside>
    </div>
  </AppShell>
  );
}