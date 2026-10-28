"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { fetchWebsites, type Website } from "@/api/websites";
import {
  DashboardExplainerSection,
  DashboardInsightsSection,
  DashboardOnboardingSection,
  scoreDeltaForLatest,
} from "@/components/dashboard/DashboardPremiumSections";
import { CountUp } from "@/components/dashboard/CountUp";
import { HealthRing } from "@/components/dashboard/HealthRing";
import {
  IconHistory,
  IconProfile,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { firstName, greetingForHour, relativeTime } from "@/lib/time";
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

/** Distinct bar color per Shopify checklist group (not score-based). */
function categoryBarTone(key: string, value: number) {
  if (!value) return "bg-[#e5e7eb]";
  const byKey: Record<string, string> = {
    urgency: "bg-[#ef4444]",
    trust: "bg-[#111111]",
    pdp: "bg-[#c4f542]",
    cart: "bg-[#f59e0b]",
  };
  return byKey[key] ?? (value >= 80 ? "bg-[#c4f542]" : value >= 50 ? "bg-[#f59e0b]" : "bg-[#ef4444]");
}

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  AUDIT_CATEGORY_PREVIEWS.map((item) => [item.key, item.label]),
);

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
    Promise.all([fetchWebsites().catch(() => ({ total: 0, items: [] })), fetchAudits().catch(() => ({ items: [], total: 0 }))])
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

  const categories = useMemo(() => {
    const raw = latest?.category_scores ?? {};
    return Object.entries(raw)
      .map(([key, value]) => ({
        key,
        label: CATEGORY_LABELS[key] ?? key.replaceAll("_", " "),
        value: score100(value) ?? 0,
      }))
      .slice(0, 6);
  }, [latest]);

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
    <AppShell title="Dashboard" description="Workspace overview">
      {highlighted && (
        <p className="dash-in mb-4 rounded-full border border-[#c4f542]/20 bg-[#c4f542] px-4 py-2 text-sm font-medium text-[#111111]">
          Latest audit is saved in your workspace.
        </p>
      )}

      <section className="dash-in relative overflow-hidden rounded-[2rem] border border-[#e5e7eb] bg-white px-6 py-7 sm:px-8">
        <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#6b7280]">
              {greeting}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
              Welcome back, {name}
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
          <div className="hidden w-full justify-center lg:flex lg:justify-end">
            <div className="dash-scale relative w-full max-w-[15.75rem] rounded-[1.6rem] border border-[#e5e7eb] bg-[#f4f5f3] px-7 py-6 shadow-[0_14px_36px_rgba(17,17,17,0.06)]">
              <div className="rounded-[1.25rem] border border-[#e5e7eb]/80 bg-white px-4 py-5">
                {scoreDelta != null && scoreDelta !== 0 && (
                  <span
                    className={cn(
                      "absolute -right-1 -top-1 z-10 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums shadow-sm",
                      scoreDelta > 0
                        ? "bg-[#c4f542] text-[#111111]"
                        : "bg-[#fef2f2] text-[#b91c1c]",
                    )}
                  >
                    {scoreDelta > 0 ? "+" : ""}
                    {scoreDelta} pts
                  </span>
                )}
                <HealthRing value={ready ? latestScore : null} label={latest ? "Latest" : "Ready"} />
              </div>
              <p className="mt-3 text-center text-xs font-medium text-[#111111]">
                {latest?.website?.domain ?? "No audits yet — run your first scan"}
              </p>
              {scoreDelta != null && scoreDelta !== 0 && (
                <p className="mt-1 text-center text-[10px] font-medium text-[#6b7280]">
                  vs previous scan on this store
                </p>
              )}
            </div>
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
                {stat.label}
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
            <p className="mt-1 text-xs text-[#6b7280]">{stat.hint}</p>
          </article>
        ))}
      </section>

      <DashboardOnboardingSection
        websiteCount={websiteCount}
        audits={audits}
        latest={latest}
        tipIndex={tipIndex}
      />

      <section className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="dash-in dash-d3 rounded-[1.7rem] border border-[#e5e7eb] bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#111111]">{toHeadingCase("Site health")}</h3>
              <p className="text-xs text-[#6b7280]">Latest checklist across four store groups</p>
            </div>
            {latestScore != null && (
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", scoreTone(latestScore))}>
                {latestScore}/100
              </span>
            )}
          </div>

          <div className="mt-5 flex justify-center lg:hidden">
            <HealthRing value={ready ? latestScore : null} size={140} />
          </div>

          <ul className="mt-6 space-y-3">
            {(categories.length > 0
              ? categories
              : AUDIT_CATEGORY_PREVIEWS.map((item) => ({
                  key: item.key,
                  label: item.label,
                  value: 0,
                }))
            ).map((item, index) => (
              <li key={item.key}>
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-medium capitalize text-[#111111]">
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full",
                        categoryBarTone(item.key, item.value || 0),
                      )}
                      aria-hidden
                    />
                    {item.label}
                  </span>
                  <span className="tabular-nums text-[#6b7280]">{item.value || "—"}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f4f5f3]">
                  <div
                    className={cn(
                      "dash-bar h-full rounded-full",
                      categoryBarTone(item.key, item.value ?? 0),
                    )}
                    style={{
                      width: `${item.value || 12}%`,
                      animationDelay: `${0.2 + index * 0.08}s`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>

          <Link
            href={ROUTES.scanner}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#c4f542] text-sm font-medium text-[#111111] transition hover:bg-[#b0e030]"
          >
            {latest ? "Analyze another site" : "Run first scan"}
          </Link>
        </article>

        <article className="dash-in dash-d4 rounded-[1.7rem] border border-[#e5e7eb] bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#111111]">{toHeadingCase("Recent reports")}</h3>
              <p className="text-xs text-[#6b7280]">Your latest saved audits</p>
            </div>
            <Link href={ROUTES.history} className="text-sm font-medium text-[#111111] hover:underline">
              View all
            </Link>
          </div>

          {audits.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-[#e5e7eb] px-4 py-10 text-center">
              <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-[#c4f542]" />
              <p className="text-sm font-medium text-[#111111]">No reports yet</p>
              <p className="mt-1 text-xs text-[#6b7280]">Completed scans will appear with scores and timestamps.</p>
            </div>
          ) : (
            <ul className="mt-5 space-y-2">
              {audits.slice(0, 5).map((audit) => {
                const score = score100(audit.overall_score);
                return (
                  <li key={audit.id}>
                    <Link
                      href={auditOpenPath(audit)}
                      className="dash-card flex items-center justify-between gap-3 rounded-2xl border border-transparent px-3 py-3 hover:border-[#e5e7eb] hover:bg-[#f4f5f3]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#c4f542] text-xs font-semibold uppercase text-[#111111]">
                          {(audit.website?.domain ?? "W").slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#111111]">
                            {audit.website?.display_name ?? audit.website?.domain ?? "Website"}
                          </p>
                          <p className="truncate text-xs text-[#6b7280]">
                            {relativeTime(audit.finished_at ?? audit.created_at)} · {audit.status}
                          </p>
                        </div>
                      </div>
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums", scoreTone(score))}>
                        {score ?? "—"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>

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
              Open →
            </span>
          </Link>
        ))}
      </section>

      <DashboardExplainerSection tipIndex={tipIndex} />
    </AppShell>
  );
}
