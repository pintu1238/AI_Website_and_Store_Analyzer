"use client";

import { Suspense } from "react";
import { Sparkles } from "lucide-react";

import { IconScanner } from "@/components/icons/NavIcons";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { ScannerChecklistAside } from "@/components/scanner/ScannerChecklistAside";
import { ScannerHowItWorks } from "@/components/scanner/ScannerHowItWorks";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScannerPageLowerSections } from "@/components/scanner/ScannerPageLowerSections";
import { ScannerRecentActivity } from "@/components/scanner/ScannerRecentActivity";
import { ScannerWorkflowPreview } from "@/components/scanner/ScannerWorkflowPreview";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

function HeroStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={cn("app-hero-stat", accent && "border-[#c4f542]/40 bg-[#c4f542]/10")}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ca3af]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
    </div>
  );
}

export default function ScannerPageClient() {
  return (
    <AppShell
      title="Store scanner"
      description="Submit a public Shopify store URL for a conversion checklist audit"
    >
      <section className="app-hero-dark dash-in px-6 py-8 sm:px-10 sm:py-10" data-motion-manual>
        <div className="app-hero-dark__orb -left-16 top-0 h-52 w-52 bg-[#c4f542]/18" aria-hidden />
        <div className="app-hero-dark__orb -right-10 bottom-0 h-44 w-44 bg-white/10" aria-hidden />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-start gap-4">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#c4f542] text-[#111111] shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
                <IconScanner className="h-7 w-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c8d4b8]">
                  <Sparkles className="h-3.5 w-3.5 text-[#c4f542]" {...lucideDefaults} />
                  {toHeadingCase("Conversion checklist")}
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-[2.35rem] sm:leading-[1.1]">
                  {toHeadingCase("Scan a storefront")}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-[#c8d4b8] sm:text-[15px]">
                  {CHECKLIST_TOTAL_POINTS} weighted detectors across urgency, trust, product page, and
                  cart. Run a full-store pass, track progress live, and share scores with your
                  merchandising team.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "Essential storefront templates",
                    "Pass / fail per checklist item",
                    "Saved to History",
                  ].map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#f4f5f3]"
                    >
                      {toHeadingCase(chip)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <HeroStat label="Checklist" value={String(CHECKLIST_TOTAL_POINTS)} accent />
              <HeroStat label="Groups" value="4" />
              <HeroStat label="Typical run" value="2–5m" />
              <HeroStat label="Progress" value="Live" accent />
            </div>
          </div>
          <div className="app-scanner-preview flex shrink-0 justify-center py-2 lg:justify-end lg:self-center">
            <ScannerWorkflowPreview />
          </div>
        </div>
      </section>

      <div className="mt-8 space-y-8">
        <ScannerHowItWorks className="dash-in dash-d1 app-lower-surface" />

        <div className="app-workspace dash-in dash-d2 overflow-hidden p-4 sm:p-5 lg:p-6">
          <div className="grid gap-5 lg:grid-cols-[1.32fr_0.68fr] lg:items-stretch">
            <div className="flex min-h-0 flex-col gap-5">
              <Suspense
                fallback={
                  <div className="app-scanner-inner p-6 text-sm text-[#6b7280]">Loading scanner…</div>
                }
              >
                <ScannerPanel className="dash-in dash-d2 shrink-0 border-0 shadow-none" />
              </Suspense>
              <ScannerRecentActivity className="dash-in dash-d3 min-h-[min(22rem,55vh)] flex-1 border-0 lg:min-h-0" />
            </div>
            <ScannerChecklistAside className="dash-in dash-d4 h-full min-h-0 lg:border-0 lg:shadow-none" />
          </div>
        </div>
      </div>

      <ScannerPageLowerSections />
    </AppShell>
  );
}