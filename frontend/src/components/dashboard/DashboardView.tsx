"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchAuditById, fetchAudits, type Audit } from "@/api/audits";
import { fetchWebsites, type Website } from "@/api/websites";
import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { DashboardAnalyticsChartsSection } from "@/components/dashboard/DashboardAnalyticsChartsSection";
import { DashboardHealthInsightsSection } from "@/components/dashboard/DashboardHealthInsightsSection";
import {
  DashboardExplainerSection,
  DashboardInsightsSection,
  DashboardOnboardingSection,
} from "@/components/dashboard/DashboardPremiumSections";
import { CountUp } from "@/components/dashboard/CountUp";
import {
  IconHistory,
  IconProfile,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { firstName, greetingForHour } from "@/lib/time";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Gauge,
  Globe2,
  LayoutDashboard,
  type LucideIcon,
  ScanSearch,
} from "lucide-react";

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  if (n > 0 && n <= 1) return Math.round(n * 100);
  return Math.round(Math.min(100, Math.max(0, n)));
}

const QUICK_ACTIONS = [
  {
    href: ROUTES.scanner,
    title: "New analysis",
    description: "Run the Shopify conversion checklist on a storefront URL.",
    icon: <IconScanner className="h-5 w-5" />,
  },
  {
    href: ROUTES.history,
    title: "History",
    description: "Revisit scores, issues, and past reports.",
    icon: <IconHistory className="h-5 w-5" />,
  },
  {
    href: ROUTES.websites,
    title: "Reports",
    description: "Manage tracked websites in one place.",
    icon: <IconWebsites className="h-5 w-5" />,
  },
  {
    href: ROUTES.profile,
    title: "Profile",
    description: "Your account, identity, and workspace.",
    icon: <IconProfile className="h-5 w-5" />,
  },
] as const;

export function DashboardView() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const [websiteCount, setWebsiteCount] = useState(0);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [ready, setReady] = useState(false);
  const tipIndex = useMemo(() => new Date().getDate() % 4, []);
  const highlighted = searchParams.get("audit");

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return;
    }
    let alive = true;
    Promise.all([
      fetchWebsites().catch(() => ({ total: 0, items: [] })),
      fetchAudits(120).catch(() => ({ items: [], total: 0 })),
    ])
      .then(([sites, reports]) => {
        if (!alive) return;
        setWebsiteCount(sites.total);
        setWebsites(sites.items ?? []);
        setAudits(reports.items);
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [authLoading, isAuthenticated]);

  const latest = audits[0];
  const latestCompletedScan = useMemo(
    () => audits.find((item) => item.status === "completed"),
    [audits],
  );
  const [fullReportAudit, setFullReportAudit] = useState<Audit | undefined>(undefined);
  const latestCompleted = useMemo(() => {
    const scoreOf = (value: number | null | undefined) => {
      if (value == null || Number.isNaN(Number(value))) return null;
      const n = Number(value);
      if (n > 0 && n <= 1) return Math.round(n * 100);
      return Math.round(Math.min(100, Math.max(0, n)));
    };
    const categoryTotal = (item: Audit) => {
      const raw = item.category_scores;
      if (!raw || typeof raw !== "object") return 0;
      return (
        [
          "sale_urgency",
          "stock_pressure",
          "buy_bar",
          "social_proof",
          "brand_trust",
          "product_clarity",
          "product_education",
          "discovery",
          "checkout_ease",
          "urgency",
          "trust",
          "pdp",
          "cart",
        ] as const
      ).reduce((sum, key) => {
        const scored = scoreOf(raw[key] ?? null);
        return sum + (scored ?? 0);
      }, 0);
    };
    // Prefer any audit with real scores (not only status=completed shells with 0s).
    const withPositiveCats = audits.find((item) => categoryTotal(item) > 0);
    if (withPositiveCats) return withPositiveCats;
    const withPositiveOverall = audits.find(
      (item) => (scoreOf(item.overall_score) ?? 0) > 0,
    );
    if (withPositiveOverall) return withPositiveOverall;
    const completed = audits.filter((item) => item.status === "completed");
    return completed.find((item) => item.overall_score != null) ?? completed[0] ?? latest;
  }, [audits, latest]);

  useEffect(() => {
    const scan = latestCompletedScan;
    if (!scan) {
      setFullReportAudit(undefined);
      return;
    }
    setFullReportAudit(scan);
    if ((scan.findings_preview?.length ?? 0) > 0) return;
    let alive = true;
    fetchAuditById(scan.id)
      .then((full) => {
        if (alive) setFullReportAudit(full);
      })
      .catch(() => {
        if (alive) setFullReportAudit(scan);
      });
    return () => {
      alive = false;
    };
  }, [latestCompletedScan]);

  const scored = audits.filter((item) => item.overall_score != null);
  const avgScore =
    scored.length > 0
      ? Math.round(
          scored.reduce((sum, item) => sum + (score100(item.overall_score) ?? 0), 0) / scored.length,
        )
      : null;
  const issueTotal = audits.reduce(
    (sum, item) => sum + (item.findings_preview?.length ?? 0),
    0,
  );

  if (!user) return null;

  const greeting = greetingForHour(new Date().getHours());
  const name = firstName(user.full_name);

  const stats: {
    label: string;
    hint: string;
    value: number;
    icon: LucideIcon;
    accent?: boolean;
  }[] = [
    { label: "Websites", hint: "Tracked in workspace", value: websiteCount, icon: Globe2 },
    { label: "Audits", hint: "Completed reports", value: audits.length, icon: ScanSearch, accent: true },
    { label: "Issues", hint: "Across all scans", value: issueTotal, icon: AlertTriangle },
    { label: "Avg. score", hint: "Workspace health", value: avgScore ?? 0, icon: Gauge, accent: true },
  ];

  return (
    <AppShell title="Dashboard" description={toHeadingCase("Workspace overview")}>
      <div className="dashboard-page dash-sharp">
      {highlighted && (
        <p className="dash-in mb-4 rounded-full border border-[#c4f542]/20 bg-[#c4f542] px-4 py-2 text-sm font-medium text-[#111111]">
          {toHeadingCase("Latest audit is saved in your workspace.")}
        </p>
      )}

      <AppPageBanner
        className="app-page-banner--dashboard"
        badge="Dashboard"
        BadgeIcon={LayoutDashboard}
        title={
          <>
            {greeting}, {name} — your{" "}
            <BannerAccent>{toHeadingCase("analytics dashboard")}</BannerAccent>
          </>
        }
        description={toHeadingCase(
          "Get a complete overview of your storefront performance with powerful insights, live checklist scores, and the next fix to ship. Paste a URL to run a conversion audit.",
        )}
        imageSrc="/images/app-banners/dashboard.jpg"
        darkImageSrc="/images/app-banners/dashboard-dark.jpg"
        imageAlt={toHeadingCase(
          "Analytics dashboard preview with health score and growth chart",
        )}
      >
        <div className="group/dashboard-scan max-w-xl">
          <HeroScanForm compact />
          <p className="mt-3 text-xs leading-5 text-[#5f6b62] transition-colors duration-300 group-hover/dashboard-scan:text-[#3f6212] dark:!text-[#d4d4d8] dark:group-hover/dashboard-scan:text-[#e4e4e7]">
            {toHeadingCase(
              "Scores, missing features, and the next fix land in this workspace as soon as the scan finishes.",
            )}
          </p>
        </div>
      </AppPageBanner>

      <section className="dash-kpi-grid mt-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className={cn(
                "dash-in dash-card group relative overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white p-5 transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:shadow-[0_14px_32px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[#c4f542]/35 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.45)]",
                stat.accent &&
                  "border-[#c4f542]/40 bg-[#eef6c4]/35 dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)]",
                `dash-d${index + 1}`,
              )}
            >
              <div
                className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#c4f542]/20 blur-2xl dark:bg-[#c4f542]/08"
                aria-hidden
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                    {toHeadingCase(stat.label)}
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                    {ready ? (
                      stat.label === "Avg. score" && avgScore == null ? (
                        "—"
                      ) : (
                        <CountUp value={stat.value} />
                      )
                    ) : (
                      <span className="inline-block h-8 w-16 rounded-lg bg-[#f4f5f3] dash-shimmer dark:bg-[#27272a]" />
                    )}
                  </p>
                  <p className="mt-1 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                    {toHeadingCase(stat.hint)}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] transition-[transform,background-color,color,box-shadow] duration-300 group-hover:scale-110",
                    stat.accent
                      ? "bg-[#111111] text-[#c4f542] shadow-[0_6px_16px_rgba(17,17,17,0.18)] group-hover:bg-[#c4f542] group-hover:text-[#111111] dark:bg-[#0a0a0a] dark:group-hover:shadow-[0_8px_20px_rgba(196,245,66,0.25)]"
                      : "border border-[#e5e7eb] bg-[#f4f5f3] text-[#111111] group-hover:border-[#c4f542]/45 group-hover:bg-[#eef6c4]/80 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5] dark:group-hover:border-[#c4f542]/35 dark:group-hover:bg-[#1f2218]",
                  )}
                  aria-hidden
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
              </div>
            </article>
          );
        })}
      </section>

      <DashboardHealthInsightsSection
        audits={audits}
        ready={ready}
        latestCompleted={latestCompleted}
      />

      <DashboardAnalyticsChartsSection audits={audits} ready={ready} />

      <DashboardOnboardingSection
        websiteCount={websiteCount}
        audits={audits}
        latest={latest}
        tipIndex={tipIndex}
      />

      <DashboardInsightsSection
        audits={audits}
        websites={websites}
        latest={fullReportAudit ?? latestCompletedScan}
        ready={ready}
      />

      <section className="dash-actions-grid mt-6" aria-label="Quick actions">
        {QUICK_ACTIONS.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "dash-in dash-card group/quick-action rounded-[10px] border border-[#e5e7eb] bg-white p-5 transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-[#c4f542]/45 hover:bg-[#fcfef8] hover:shadow-[0_16px_36px_rgba(17,17,17,0.1)] dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.48)]",
              `dash-d${index + 3}`,
            )}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#c4f542] text-[#0a0a0a] shadow-[0_4px_12px_rgba(196,245,66,0.25)] transition-[transform,background-color,color,box-shadow] duration-300 group-hover/quick-action:scale-110 group-hover/quick-action:bg-[#111111] group-hover/quick-action:text-[#c4f542] group-hover/quick-action:shadow-[0_8px_20px_rgba(196,245,66,0.35)] dark:text-[#0a0a0a] dark:group-hover/quick-action:bg-[#c4f542] dark:group-hover/quick-action:text-[#0a0a0a]">
              {item.icon}
            </span>
            <h3 className="mt-4 font-semibold text-[#111111] transition-colors duration-300 group-hover/quick-action:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/quick-action:text-[#e8ff9a]">
              {toHeadingCase(item.title)}
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#6b7280] transition-colors duration-300 group-hover/quick-action:text-[#52525b] dark:text-[#d4d4d8] dark:group-hover/quick-action:text-[#e4e4e7]">
              {toHeadingCase(item.description)}
            </p>
            <span className="mt-4 inline-flex rounded-md text-sm font-medium text-[#111111] transition-[transform,color,background-color,box-shadow] duration-200 group-hover/quick-action:translate-x-1 group-hover/quick-action:bg-[#eef6c4]/70 group-hover/quick-action:px-2 group-hover/quick-action:py-0.5 group-hover/quick-action:text-[#0f172a] group-hover/quick-action:shadow-[0_2px_10px_rgba(196,245,66,0.12)] dark:text-[#e4e4e7] dark:group-hover/quick-action:bg-[#2a3218] dark:group-hover/quick-action:text-[#c4f542]">
              {toHeadingCase("Open")} →
            </span>
          </Link>
        ))}
      </section>

      <DashboardExplainerSection tipIndex={tipIndex} />
      </div>
    </AppShell>
  );
}
