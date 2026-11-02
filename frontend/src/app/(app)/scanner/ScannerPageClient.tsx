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
    <div
      className={cn(
        "app-hero-stat min-w-0 px-3 py-3 sm:px-4 sm:py-[0.85rem]",
        accent && "border-[#c4f542]/40 bg-[#c4f542]/10",
      )}
    >
      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af] sm:text-[10px] sm:tracking-[0.14em]">
        {label}
      </p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight sm:mt-1 sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

export default function ScannerPageClient() {
  return (
    <AppShell
      title="Store scanner"
      description="Submit a public Shopify store URL for a conversion checklist audit"
    >
      <section
        className="app-hero-dark dash-in px-4 py-6 sm:px-6 sm:py-8 md:px-10 md:py-10"
        data-motion-manual
      >
        <div className="app-hero-dark__orb -left-16 top-0 h-40 w-40 bg-[#c4f542]/18 sm:h-52 sm:w-52" aria-hidden />
        <div className="app-hero-dark__orb -right-10 bottom-0 h-36 w-36 bg-white/10 sm:h-44 sm:w-44" aria-hidden />
        <div className="relative grid items-center gap-6 sm:gap-8 lg:grid-cols-[1fr_auto] lg:gap-10">
          <div className="min-w-0">
            <div className="flex items-start gap-3 sm:gap-4">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c4f542] text-[#111111] shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:h-14 sm:w-14 sm:rounded-2xl">
                <IconScanner className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="inline-flex max-w-full flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c8d4b8] sm:text-[11px] sm:tracking-[0.2em]">
                  <Sparkles className="h-3 w-3 shrink-0 text-[#c4f542] sm:h-3.5 sm:w-3.5" {...lucideDefaults} />
                  {toHeadingCase("Conversion checklist")}
                </p>
                <h1 className="mt-1.5 text-[1.6rem] font-semibold leading-[1.12] tracking-tight sm:mt-2 sm:text-3xl sm:leading-[1.1] md:text-[2.35rem]">
                  {toHeadingCase("Scan a storefront")}
                </h1>
              </div>
            </div>

            <p className="mt-4 max-w-xl text-[13px] leading-[1.55] text-[#c8d4b8] sm:mt-3 sm:text-sm sm:leading-6 md:text-[15px]">
              {CHECKLIST_TOTAL_POINTS} weighted detectors across urgency, trust, product page, and cart.
              Run a full-store pass, track progress live, and share scores with your merchandising team.
            </p>

            <ul className="mt-4 grid gap-2 sm:flex sm:flex-wrap sm:gap-2">
              {[
                "Essential storefront templates",
                "Pass / fail per checklist item",
                "Saved to History",
              ].map((chip) => (
                <li key={chip}>
                  <span className="flex w-full items-center rounded-xl border border-white/12 bg-white/[0.07] px-3 py-2 text-[11px] font-medium leading-snug text-[#f4f5f3] sm:inline-flex sm:w-auto sm:rounded-full sm:px-3 sm:py-1 sm:text-xs">
                    {toHeadingCase(chip)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="relative mt-5 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-3 lg:grid-cols-4">
              <HeroStat label="Checklist" value={String(CHECKLIST_TOTAL_POINTS)} accent />
              <HeroStat label="Groups" value="4" />
              <HeroStat label="Typical run" value="2–5m" />
              <HeroStat label="Progress" value="Live" accent />
            </div>
          </div>
          <div className="app-scanner-preview hidden shrink-0 justify-center py-2 md:flex lg:justify-end lg:self-center">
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