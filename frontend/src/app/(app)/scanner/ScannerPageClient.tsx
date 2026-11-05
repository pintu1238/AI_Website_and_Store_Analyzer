"use client";

import { Suspense } from "react";
import { Activity, Clock3, Layers3, ListChecks, ScanSearch } from "lucide-react";

import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { AppSummaryStat } from "@/components/app/AppSummaryStat";
import { AppShell } from "@/components/layout/AppShell";
import { ScannerChartsSection } from "@/components/scanner/ScannerChartsSection";
import { ScannerChecklistAside } from "@/components/scanner/ScannerChecklistAside";
import { ScannerHowItWorks } from "@/components/scanner/ScannerHowItWorks";
import { ScannerPanel } from "@/components/scanner/ScannerPanel";
import { ScannerPageLowerSections } from "@/components/scanner/ScannerPageLowerSections";
import { ScannerRecentActivity } from "@/components/scanner/ScannerRecentActivity";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export default function ScannerPageClient() {
  return (
    <AppShell
      title="Store scanner"
      description="Submit a public Shopify store URL for a conversion checklist audit"
    >
      <AppPageBanner
        badge="Analyze"
        BadgeIcon={ScanSearch}
        title={
          <>
            <BannerAccent>{toHeadingCase("Analyze your")}</BannerAccent> website
          </>
        }
        description={`Enter your storefront URL and let AI run the ${CHECKLIST_TOTAL_POINTS}-point conversion checklist — urgency, trust, product page, and cart — with ranked recommendations.`}
        imageSrc="/images/app-banners/scanner.jpg"
        darkImageSrc="/images/app-banners/scanner-user-dark.jpg"
        imageAlt="Website analysis preview with URL bar and magnifying glass"
        primaryCta={{ href: "#scanner-panel", label: "Start analysis" }}
        secondaryCta={{ href: ROUTES.history, label: "View history" }}
      >
        <ul className="flex flex-wrap gap-2">
          {["Fast analysis", "AI-powered insights", "Detailed report"].map((chip) => (
            <li
              key={chip}
              className="rounded-full border border-[#c4f542]/45 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#3f6212] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)] dark:text-[#d9f99d]"
            >
              {toHeadingCase(chip)}
            </li>
          ))}
        </ul>
      </AppPageBanner>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3 lg:grid-cols-4">
        <AppSummaryStat label="Checklist" value={String(CHECKLIST_TOTAL_POINTS)} icon={ListChecks} accent />
        <AppSummaryStat label="Groups" value="4" icon={Layers3} />
        <AppSummaryStat label="Typical run" value="2–5m" icon={Clock3} />
        <AppSummaryStat label="Progress" value="Live" icon={Activity} accent />
      </div>

      <div id="scanner-panel" className="mt-8 scroll-mt-28 space-y-8">
        <ScannerHowItWorks className="dash-in dash-d1" />

        <div
          className={cn(
            scannerTheme.outlineSection,
            "dash-in dash-d2 overflow-hidden py-5 sm:py-6 lg:py-7",
          )}
        >
          <div className="grid gap-5 px-5 sm:px-6 lg:px-8 lg:grid-cols-[1.32fr_0.68fr] lg:items-stretch">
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

      <div className="mt-8">
        <ScannerChartsSection />
      </div>
      <ScannerPageLowerSections />
    </AppShell>
  );
}
