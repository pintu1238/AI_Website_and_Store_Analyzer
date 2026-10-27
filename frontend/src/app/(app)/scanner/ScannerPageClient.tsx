"use client";

import { Suspense } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";

import { IconScanner } from "@/components/icons/NavIcons";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { ScannerChecklistAside } from "@/components/scanner/ScannerChecklistAside";
import { ScannerHowItWorks } from "@/components/scanner/ScannerHowItWorks";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScannerPageLowerSections } from "@/components/scanner/ScannerPageLowerSections";
import { ScannerRecentActivity } from "@/components/scanner/ScannerRecentActivity";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";

export default function ScannerPageClient() {
  return (
    <AppShell
      title="Store scanner"
      description="Submit a public Shopify store URL for a conversion checklist audit"
    >
      <section className="dash-in relative overflow-hidden border border-[#e5e7eb] bg-white px-5 py-6 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -left-20 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-[#c4f542]/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 top-0 h-40 w-40 rounded-full bg-[#c4f542]/25 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div className="flex flex-wrap items-start gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#c4f542] text-[#111111] shadow-sm shadow-[#111111]/10">
              <IconScanner className="h-7 w-7" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                <Sparkles className="h-3.5 w-3.5 text-[#111111]" {...lucideDefaults} />
                Conversion checklist
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] sm:text-[2.35rem] sm:leading-[1.1]">
                Scan a storefront
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#6b7280] sm:text-[15px]">
                {CHECKLIST_TOTAL_POINTS} weighted detectors across urgency, trust, product page, and
                cart. Run a full-store pass, track progress live, and share scores with your
                merchandising team.
              </p>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#6b7280]">
                Scroll for the full checklist matrix, report deliverables, scanner FAQ, and when to
                schedule your next run.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Essential storefront templates", "Pass / fail per checklist item", "Saved to History"].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-[#e5e7eb] bg-[#f4f5f3] px-3 py-1 text-xs font-medium text-[#111111]"
                    >
                      {chip}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#e5e7eb] bg-[#f4f5f3]/50 shadow-[0_20px_40px_rgba(17,17,17,0.08)]">
            <Image
              src="/images/app/scanner-how-it-works-flow.jpg"
              alt=""
              width={640}
              height={360}
              className="h-auto w-full object-cover"
              priority
            />
            <p className="border-t border-[#e5e7eb] bg-white px-3 py-2 text-center text-[11px] font-medium text-[#6b7280]">
              URL → live progress → checklist report
            </p>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <ScannerHowItWorks />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.75fr] lg:items-stretch">
        <div className="flex flex-col gap-6 lg:min-h-0">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 text-sm text-[#6b7280]">
                Loading scanner…
              </div>
            }
          >
            <ScannerPanel />
          </Suspense>
          <ScannerRecentActivity className="flex-1" />
        </div>
        <ScannerChecklistAside />
      </div>

      <ScannerPageLowerSections />
    </AppShell>
  );
}