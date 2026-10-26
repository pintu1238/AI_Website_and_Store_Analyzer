"use client";

import { Suspense } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";

export default function ScannerPageClient() {
  return (
    <AppShell
      title="Store scanner"
      description="Submit a public Shopify store URL for a conversion checklist audit"
    >
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <Suspense
          fallback={
            <div className="text-sm text-[var(--muted)]">Loading scanner…</div>
          }
        >
          <ScannerPanel />
        </Suspense>

        <aside className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Preview panel
          </p>
          <div className="mt-4">
            <ScoreRing
              size="sm"
              label="Estimated score"
              preview
              caption={`Out of 100 · ${CHECKLIST_TOTAL_POINTS} points`}
            />
          </div>
          <ul className="mt-6 space-y-2 text-sm text-[var(--muted)]">
            <li>• Prioritize home, product, and cart pages</li>
            <li>• Run 21 conversion checklist detectors</li>
            <li>• Live progress, then ✅/❌ group reports</li>
          </ul>
        </aside>
      </div>
    </AppShell>
  );
}
