"use client";

import { Suspense } from "react";
import { Activity, Clock3, Layers3, ListChecks, ScanSearch } from "lucide-react";

import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { AppSummaryStat } from "@/components/app/AppSummaryStat";
import { AppShell } from "@/components/layout/AppShell";
import { ScannerAnalyzeForm } from "@/components/scanner/ScannerAnalyzeForm";
import { ScannerChartsSection } from "@/components/scanner/ScannerChartsSection";
import { ScannerChecklistAside } from "@/components/scanner/ScannerChecklistAside";
import { ScannerHowItWorks } from "@/components/scanner/ScannerHowItWorks";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScannerPageLowerSections } from "@/components/scanner/ScannerPageLowerSections";
import { ScannerRecentActivity } from "@/components/scanner/ScannerRecentActivity";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export default function ScannerPageClient() {
  return (
    <AppShell
      title="Store scanner"
      description={toHeadingCase(
        "Submit a public Shopify store URL for a conversion checklist audit",
      )}
    >
      <div className="scanner-page dash-sharp">
      <AppPageBanner
        className="app-page-banner--scanner"
        badge="Analyze"
        BadgeIcon={ScanSearch}
        title={
          <>
            <BannerAccent>{toHeadingCase("Analyze your")}</BannerAccent>{" "}
            {toHeadingCase("website")}
          </>
        }
        description={toHeadingCase(
          "Enter your storefront URL and let AI run the conversion checklist — nine groups across urgency, proof, product, and checkout — with ranked recommendations.",
        )}
        imageSrc="/images/app-banners/scanner.jpg"
        darkImageSrc="/images/app-banners/scanner-user-dark.jpg"
        imageAlt="Website analysis preview with URL bar and magnifying glass"
        primarySlot={
          <Suspense
            fallback={
              <div className="h-12 w-full max-w-[34rem] animate-pulse rounded-[2px] bg-[#e5e7eb] dark:bg-[#27272a]" />
            }
          >
            <ScannerAnalyzeForm variant="banner" />
          </Suspense>
        }
      >
        <ul className="group/scanner-chips flex flex-wrap gap-2">
          {["Fast analysis", "AI-powered insights", "Detailed report"].map((chip) => (
            <li
              key={chip}
              className="cursor-default rounded-[2px] border border-[#c4f542]/40 bg-[#c4f542]/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#3f6212] transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-[#c4f542]/65 hover:bg-[#c4f542]/22 hover:shadow-[0_4px_14px_rgba(196,245,66,0.18)] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.08)] dark:text-[#d9f99d] dark:hover:border-[rgba(196,245,66,0.55)] dark:hover:bg-[rgba(196,245,66,0.16)] dark:hover:shadow-[0_4px_16px_rgba(196,245,66,0.12)]"
            >
              {toHeadingCase(chip)}
            </li>
          ))}
        </ul>
      </AppPageBanner>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3 lg:grid-cols-4">
        <AppSummaryStat label="Checklist" value="Full" icon={ListChecks} accent />
        <AppSummaryStat label="Groups" value="9" icon={Layers3} />
        <AppSummaryStat label="Typical run" value="2–5 min" icon={Clock3} />
        <AppSummaryStat label="Progress" value="Live" icon={Activity} accent />
      </div>

      <div id="scanner-panel" className="mt-8 scroll-mt-28 space-y-8">
        <ScannerHowItWorks className="dash-in dash-d1" />

        <div
          className={cn(
            scannerTheme.outlineSection,
            "group/scanner-workspace dash-in dash-d2 overflow-hidden py-3 transition-[box-shadow,border-color] duration-300 hover:shadow-[0_20px_48px_rgba(17,17,17,0.1)] sm:py-5 xl:py-7 dark:hover:shadow-[0_22px_52px_rgba(0,0,0,0.55)]",
          )}
        >
          {/*
            Stack on phone/tablet/small laptop (sidebar eats width).
            Side-by-side only from xl so the preview column stays readable.
          */}
          <div className="grid grid-cols-1 gap-4 px-3 sm:gap-5 sm:px-5 md:px-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(17.5rem,24rem)] xl:items-start xl:gap-6 xl:px-8">
            <Suspense
              fallback={
                <div className="app-scanner-inner p-4 text-sm text-[#6b7280] sm:p-6">
                  {toHeadingCase("Loading scanner…")}
                </div>
              }
            >
              <ScannerPanel className="dash-in dash-d2 min-w-0 border-0 shadow-none" />
            </Suspense>

            <ScannerChecklistAside className="dash-in dash-d3 min-w-0 border-0 shadow-none xl:row-span-2 xl:self-start" />

            <ScannerRecentActivity className="dash-in dash-d4 min-w-0 border-0 shadow-none" />
          </div>
        </div>
      </div>

      <div className="mt-8">
        <ScannerChartsSection />
      </div>
      <ScannerPageLowerSections />
      </div>
    </AppShell>
  );
}
