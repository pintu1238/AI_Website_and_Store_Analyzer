"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchAudits, type Audit } from "@/api/audits";
import { fetchWebsites, type Website } from "@/api/websites";
import { DashboardHealthInsightsSection } from "@/components/dashboard/DashboardHealthInsightsSection";
import {
  DashboardExplainerSection,
  DashboardInsightsSection,
  DashboardOnboardingSection,
  scoreDeltaForLatest,
} from "@/components/dashboard/DashboardPremiumSections";
import { CountUp } from "@/components/dashboard/CountUp";
import { DashboardHeroSnapshot } from "@/components/dashboard/DashboardHeroSnapshot";
import {
  IconHistory,
  IconProfile,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { firstName, greetingForHour } from "@/lib/time";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return n <= 10 ? Math.round(n * 10) : Math.round(n);
}

function scoreTone(value: number | null) {
  if (value == null) return "bg-[#f4f5f3] text-[#6b7280]";
  if (value >= 80) return "bg-[#c4f542] text-[#111111]";
  if (value >= 50) return "bg-[#fff7ed] text-[#9a3412]";
  return "bg-[#fef2f2] text-[#b91c1c]";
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
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const [websiteCount, setWebsiteCount] = useState(0);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [ready, setReady] = useState(false);
  const tipIndex = useMemo(() => new Date().getDate() % 4, []);
  const highlighted = searchParams.get("audit");

  useEffect(() => {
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
  }, []);

  const latest = audits[0];
  const latestCompleted = useMemo(
    () => audits.find((item) => item.status === "completed") ?? latest,
    [audits, latest],
  );
  const latestScore = score100(latest?.overall_score);
  const scoreDelta = useMemo(() => scoreDeltaForLatest(audits), [audits]);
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

  const stats = [
    { label: "Websites", hint: "Tracked in workspace", value: websiteCount },
    { label: "Audits", hint: "Completed reports", value: audits.length },
    { label: "Issues", hint: "Across all scans", value: issueTotal },
    { label: "Avg. score", hint: "Workspace health", value: avgScore ?? 0 },
  ];

  return (
    <AppShell title="Dashboard" description={toHeadingCase("Workspace overview")}>
      {highlighted && (
        <p className="dash-in mb-4 rounded-full border border-[#c4f542]/20 bg-[#c4f542] px-4 py-2 text-sm font-medium text-[#111111]">
          Latest audit is saved in your workspace.
        </p>
      )}

      <section className="dash-in relative overflow-hidden rounded-[2rem] border border-[#e5e7eb] bg-white px-6 py-7 shadow-[0_22px_48px_rgba(17,17,17,0.06)] sm:px-8">
        <div
          className="pointer-events-none absolute -right-24 top-0 h-56 w-56 rounded-full bg-[#c4f542]/12 blur-3xl"
          aria-hidden
        />
        <div className="relative grid gap-10 lg:grid-cols-[1.15fr_minmax(17rem,26rem)] lg:items-center lg:gap-12">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#6b7280]">
              {greeting}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
              {toHeadingCase("Welcome back")}, {name}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-[#6b7280]">
              Paste a public Shopify or D2C storefront to run the {CHECKLIST_TOTAL_POINTS}-point
              conversion checklist. Scores, missing features, and next steps land here as soon as
              the scan finishes.
            </p>
            <div className="mt-6 max-w-xl">
              <HeroScanForm compact />
            </div>
          </div>
          <div className="hidden w-full justify-center pt-4 md:flex lg:justify-end lg:pt-0">
            <DashboardHeroSnapshot
              ready={ready}
              latest={latest}
              latestScore={latestScore}
              scoreDelta={scoreDelta}
            />
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <article
            key={stat.label}
            className={cn(
              "dash-in dash-card rounded-[1.5rem] border border-[#e5e7eb] bg-white p-5",
              `dash-d${index + 1}`,
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                {toHeadingCase(stat.label)}
              </p>
              <span className="h-2 w-2 rounded-full bg-[#c4f542]" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
              {ready ? (
                stat.label === "Avg. score" && avgScore == null ? (
                  "—"
                ) : (
                  <CountUp value={stat.value} />
                )
              ) : (
                <span className="inline-block h-8 w-16 rounded-lg bg-[#f4f5f3] dash-shimmer" />
              )}
            </p>
            <p className="mt-1 text-xs text-[#6b7280]">{toHeadingCase(stat.hint)}</p>
          </article>
        ))}
      </section>

      <DashboardOnboardingSection
        websiteCount={websiteCount}
        audits={audits}
        latest={latest}
        tipIndex={tipIndex}
      />

      <DashboardHealthInsightsSection
        audits={audits}
        ready={ready}
        latestCompleted={latestCompleted}
      />

      <DashboardInsightsSection
        audits={audits}
        websites={websites}
        latest={latestCompleted}
        ready={ready}
      />

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_ACTIONS.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "dash-in dash-card group rounded-[1.5rem] border border-[#e5e7eb] bg-white p-5",
              `dash-d${index + 3}`,
            )}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#c4f542] text-[#111111] transition group-hover:bg-[#111111] group-hover:text-[#c4f542]">
              {item.icon}
            </span>
            <h3 className="mt-4 font-semibold text-[#111111]">{toHeadingCase(item.title)}</h3>
            <p className="mt-1 text-sm leading-6 text-[#6b7280]">{item.description}</p>
            <span className="mt-4 inline-flex text-sm font-medium text-[#111111] transition group-hover:translate-x-0.5">
              {toHeadingCase("Open")} →
            </span>
          </Link>
        ))}
      </section>

      <DashboardExplainerSection tipIndex={tipIndex} />
    </AppShell>
  );
}
