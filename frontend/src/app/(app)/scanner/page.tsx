"use client";

import { Suspense } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScoreRing } from "@/components/ui/ScoreRing";

export default function ScannerPage() {
  return (
    <AppShell title="Scanner" description="Submit a public website URL for audit">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <Suspense fallback={<div className="text-sm text-[var(--muted)]">Loading scanner…</div>}>
          <ScannerPanel />
        </Suspense>

        <aside className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Preview panel
          </p>
          <div className="mt-4">
            <ScoreRing size="sm" label="Estimated score" preview caption="Not measured yet" />
          </div>
          <ul className="mt-6 space-y-2 text-sm text-[var(--muted)]">
            <li>• Crawl depth limits and SSRF checks</li>
            <li>• Category module execution</li>
            <li>• Live progress stream</li>
          </ul>
        </aside>
      </div>
    </AppShell>
  );
}