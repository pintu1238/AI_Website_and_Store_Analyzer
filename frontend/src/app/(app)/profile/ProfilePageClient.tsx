"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  Globe,
  History,
  Mail,
  ScanSearch,
  Shield,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { fetchWebsites, type Website } from "@/api/websites";
import { CountUp } from "@/components/dashboard/CountUp";
import { HealthRing } from "@/components/dashboard/HealthRing";
import {
  IconHistory,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import {
  cardAccentLine,
  cardGlowOrb,
  iconChip,
  interactiveCard,
  interactiveCardLink,
} from "@/components/marketing/marketingCardStyles";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { firstName, relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function formatJoined(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return n <= 10 ? Math.round(n * 10) : Math.round(n);
}

function scoreTone(value: number | null) {
  if (value == null) {
    return "bg-[#f4f5f3] text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]";
  }
  if (value >= 80) return "bg-[#c4f542] text-[#0a0a0a]";
  if (value >= 50) {
    return "bg-[#fff7ed] text-[#9a3412] dark:bg-amber-950/40 dark:text-amber-200";
  }
  return "bg-[#fef2f2] text-[#b91c1c] dark:bg-red-950/40 dark:text-red-200";
}

function StatSkeleton() {
  return (
    <div
      className="h-[88px] animate-pulse rounded-[10px] bg-[#f4f5f3] dark:bg-[#18181b]"
      aria-hidden
    />
  );
}

const QUICK_ACTIONS = [
  {
    href: ROUTES.scanner,
    title: "Run an audit",
    body: "Analyze a public website and save the report to this account.",
    icon: <IconScanner className="h-5 w-5" />,
  },
  {
    href: ROUTES.history,
    title: "Audit history",
    body: "Revisit scores, issues, and past reports tied to your workspace.",
    icon: <IconHistory className="h-5 w-5" />,
  },
  {
    href: ROUTES.websites,
    title: "Your websites",
    body: "Manage storefronts and domains attached to this profile.",
    icon: <IconWebsites className="h-5 w-5" />,
  },
] as const;

export default function ProfilePageClient() {
  const { user, logout } = useAuth();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchWebsites().catch(() => ({ total: 0, items: [] as Website[] })),
      fetchAudits().catch(() => ({ total: 0, items: [] as Audit[] })),
    ]).then(([sites, reports]) => {
      if (!alive) return;
      setWebsites(sites.items);
      setAudits(reports.items);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const websiteCount = websites.length;
  const auditCount = audits.length;

  const latestCompleted = useMemo(() => {
    return (
      audits.find((a) => a.status === "completed" && a.overall_score != null) ??
      audits.find((a) => a.status === "completed") ??
      null
    );
  }, [audits]);

  const latestScore = score100(latestCompleted?.overall_score);

  const recentAudits = useMemo(
    () =>
      [...audits]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5),
    [audits],
  );

  const recentWebsites = useMemo(
    () =>
      [...websites]
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, 4),
    [websites],
  );

  const milestones = useMemo(() => {
    const items: { label: string; done: boolean; hint: string }[] = [
      {
        label: "Profile created",
        done: true,
        hint: formatJoined(user?.created_at ?? ""),
      },
      {
        label: "Email verified",
        done: Boolean(user?.is_verified),
        hint: user?.is_verified ? "Account trusted" : "Verify for full access",
      },
      {
        label: "First website saved",
        done: websiteCount >= 1,
        hint: websiteCount >= 1 ? `${websiteCount} tracked` : "Add a storefront",
      },
      {
        label: "First audit completed",
        done: audits.some((a) => a.status === "completed"),
        hint: auditCount >= 1 ? `${auditCount} total runs` : "Run the scanner",
      },
      {
        label: "Power user",
        done: auditCount >= 10,
        hint: auditCount >= 10 ? "10+ audits" : `${Math.max(0, 10 - auditCount)} to go`,
      },
    ];
    return items;
  }, [auditCount, audits, user?.created_at, user?.is_verified, websiteCount]);

  if (!user) return null;

  const details = [
    { label: "Full name", value: user.full_name, icon: BadgeCheck },
    { label: "Email", value: user.email, icon: Mail },
    { label: "Account status", value: user.is_active ? "Active" : "Inactive", icon: Shield },
    {
      label: "Email verification",
      value: user.is_verified ? "Verified" : "Not verified",
      icon: Mail,
    },
    { label: "Member since", value: formatJoined(user.created_at), icon: Calendar },
  ];

  const greeting = firstName(user.full_name);

  return (
    <AppShell title="Profile" description="Your Analyzer account, identity, and workspace.">
      {!user.is_verified ? (
        <section className="profile-verify-banner mb-6 overflow-hidden rounded-[10px] border border-[#f59e0b]/35 bg-gradient-to-r from-[#fffbeb] via-white to-[#eef6c4] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="profile-verify-banner__title text-[13px] font-semibold text-[#111111]">
                {toHeadingCase("Verify your email address")}
              </p>
              <p className="profile-verify-banner__body mt-1 text-[13px] leading-relaxed text-[#6b7280]">
                Confirm {user.email} so saved audits and website history stay securely tied to this
                profile.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <section
        className={cn(
          interactiveCard,
          "relative overflow-hidden !rounded-[10px] px-6 py-8 sm:px-8",
        )}
      >
        <div className={cardGlowOrb} aria-hidden />
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#c4f542]/25 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-center">
            <span className="relative inline-flex h-[100px] w-[100px] shrink-0 items-center justify-center rounded-full bg-[#c4f542] text-[30px] font-semibold tracking-tight !text-[#0a0a0a] ring-4 ring-white shadow-[0_16px_40px_rgba(196,245,66,0.35)] dark:ring-[#0f0f0f] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
              {initialsFor(user.full_name)}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6b7280] dark:text-[#a1a1aa]">
                {toHeadingCase("Your profile")}
              </p>
              <h2 className="mt-1 text-[2rem] font-semibold leading-tight tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-[2.15rem]">
                {user.full_name}
              </h2>
              <p className="mt-1 break-all text-[15px] text-[#6b7280] dark:text-[#d4d4d8] sm:break-normal">
                {user.email}
              </p>
              <p className="mt-2 text-[13px] text-[#6b7280] dark:text-[#a1a1aa]">
                Hi {greeting} — this is your identity hub for scans, websites, and reports.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span
                  className={
                    user.is_verified
                      ? "inline-flex items-center gap-1.5 rounded-full bg-[#c4f542] px-3 py-1 text-[12px] font-semibold text-[#0a0a0a]"
                      : "inline-flex items-center gap-1.5 rounded-full bg-[#eef6c4] px-3 py-1 text-[12px] font-semibold text-[#6b7280] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d4d4d8]"
                  }
                >
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                  {toHeadingCase(user.is_verified ? "Verified account" : "Email not verified")}
                </span>
                <span className="inline-flex items-center rounded-full border border-[#e5e7eb] bg-white px-3 py-1 text-[12px] font-medium text-[#111111] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5]">
                  {user.is_active ? "Active" : "Inactive"}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#111111] px-3 py-1 text-[12px] font-medium text-[#c4f542] dark:bg-[#0a0a0a]">
                  {toHeadingCase("V1 workspace")}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col lg:items-stretch">
            <Link
              href={ROUTES.scanner}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#c4f542] px-5 text-[14px] font-semibold text-[#0a0a0a] transition hover:bg-[#b0e030]"
            >
              <ScanSearch className="h-4 w-4" aria-hidden />
              {toHeadingCase("Analyze a website")}
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {!ready ? (
          <>
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </>
        ) : (
          [
            { label: "Websites", value: websiteCount, hint: "Tracked storefronts" },
            { label: "Audits", value: auditCount, hint: "Saved report runs" },
            {
              label: "Latest score",
              value: latestScore ?? "—",
              hint: latestCompleted?.website?.domain ?? "Run your first scan",
              isScore: true,
            },
            {
              label: "Member for",
              value: Math.max(
                1,
                Math.round(
                  (Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24),
                ),
              ),
              hint: "Days on Analyzer",
              suffix: "d",
            },
          ].map((stat) => (
            <article
              key={stat.label}
              className={cn(
                interactiveCard,
                "!rounded-[10px] p-5",
                stat.isScore && latestScore != null && "ring-1 ring-[#c4f542]/35",
              )}
            >
              <div className={cardGlowOrb} aria-hidden />
              <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                {toHeadingCase(stat.label)}
              </p>
              <p className="relative mt-2 text-[2rem] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {typeof stat.value === "number" ? (
                  <>
                    <CountUp value={stat.value} />
                    {stat.suffix ?? ""}
                  </>
                ) : (
                  stat.value
                )}
              </p>
              <p className="relative mt-1 truncate text-[12px] text-[#6b7280] dark:text-[#d4d4d8]">
                {toHeadingCase(stat.hint)}
              </p>
              <div className={cn(cardAccentLine, "relative mt-4 max-w-[3rem] group-hover:w-full")} aria-hidden />
            </article>
          ))
        )}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[10px] border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)] sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("Recent activity")}
              </h3>
              <p className="mt-1 text-[13px] text-[#6b7280] dark:text-[#d4d4d8]">
                Your latest audits across all websites.
              </p>
            </div>
            <Link
              href={ROUTES.history}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#111111] transition hover:text-[#6b7280] dark:text-[#f4f4f5] dark:hover:text-[#c4f542]"
            >
              {toHeadingCase("View all")}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {!ready ? (
            <ul className="mt-5 space-y-3">
              {[0, 1, 2].map((i) => (
                <li
                  key={i}
                  className="h-16 animate-pulse rounded-[10px] bg-[#f4f5f3] dark:bg-[#141416]"
                />
              ))}
            </ul>
          ) : recentAudits.length === 0 ? (
            <div className="mt-6 rounded-[10px] border border-dashed border-[#e5e7eb] bg-[#f4f5f3] px-5 py-10 text-center dark:border-[#3f3f46] dark:bg-[#141416]">
              <History className="mx-auto h-8 w-8 text-[#6b7280] dark:text-[#a1a1aa]" aria-hidden />
              <p className="mt-3 text-[15px] font-semibold text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("No audits yet")}
              </p>
              <p className="mt-1 text-[13px] text-[#6b7280] dark:text-[#d4d4d8]">
                Run your first scan and activity will show up here automatically.
              </p>
              <Link
                href={ROUTES.scanner}
                className="mt-5 inline-flex h-10 items-center rounded-full bg-[#c4f542] px-5 text-[13px] font-semibold text-[#0a0a0a] transition hover:bg-[#b0e030]"
              >
                {toHeadingCase("Open scanner")}
              </Link>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-[#e5e7eb] dark:divide-[#333338]">
              {recentAudits.map((audit) => {
                const score = score100(audit.overall_score);
                const domain = audit.website?.display_name ?? audit.website?.domain ?? "Website";
                return (
                  <li key={audit.id}>
                    <Link
                      href={auditOpenPath(audit)}
                      className="group flex flex-col gap-2 rounded-[10px] py-4 transition hover:bg-[#fafaf9] dark:hover:bg-[#1c1c1f] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#111111] dark:text-[#fafafa]">
                          {domain}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
                          {relativeTime(audit.finished_at ?? audit.created_at)} ·{" "}
                          <span className="capitalize">{audit.status}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex min-w-[3rem] items-center justify-center rounded-full px-2.5 py-1 text-[13px] font-semibold",
                            scoreTone(score),
                          )}
                        >
                          {score == null ? "—" : `${score}`}
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 text-[#6b7280] opacity-0 transition group-hover:opacity-100 dark:text-[#a1a1aa]"
                          aria-hidden
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="grid gap-4 content-start">
          <section className={cn(interactiveCard, "!rounded-[10px] p-6 sm:p-7")}>
            <div className={cardGlowOrb} aria-hidden />
            <h3 className="relative text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Health snapshot")}
            </h3>
            <p className="relative mt-1 text-[13px] text-[#6b7280] dark:text-[#d4d4d8]">
              Latest completed audit score for this account.
            </p>
            <div className="relative mt-4 flex flex-col items-center justify-center rounded-[10px] bg-[#f4f5f3] py-6 dark:bg-[#141416]">
              <HealthRing
                value={ready ? latestScore : null}
                size={152}
                label={latestCompleted ? "Latest" : "Ready"}
              />
              <p className="mt-2 max-w-[16rem] truncate text-center text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                {latestCompleted?.website?.domain ?? toHeadingCase("No completed audit yet")}
              </p>
            </div>
          </section>

          <section className="rounded-[10px] border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)] sm:p-7">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#c4f542]" aria-hidden />
              <h3 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("Milestones")}
              </h3>
            </div>
            <ul className="mt-4 space-y-3">
              {milestones.map((item) => (
                <li
                  key={item.label}
                  className={cn(
                    "flex items-start gap-3 rounded-[10px] border px-3 py-2.5 transition",
                    item.done
                      ? "border-[#c4f542]/40 bg-[#eef6c4]/50 dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)]"
                      : "border-[#e5e7eb] bg-[#f4f5f3]/60 dark:border-[#3f3f46] dark:bg-[#141416]",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                      item.done
                        ? "bg-[#c4f542] text-[#0a0a0a]"
                        : "bg-white text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]",
                    )}
                    aria-hidden
                  >
                    {item.done ? "✓" : "·"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(item.label)}
                    </p>
                    <p className="text-[12px] text-[#6b7280] dark:text-[#d4d4d8]">{item.hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[10px] border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)] sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("Your websites")}
              </h3>
              <p className="mt-1 text-[13px] text-[#6b7280] dark:text-[#d4d4d8]">
                Stores linked to this profile.
              </p>
            </div>
            <Link
              href={ROUTES.websites}
              className="text-[13px] font-semibold text-[#111111] hover:text-[#6b7280] dark:text-[#f4f4f5] dark:hover:text-[#c4f542]"
            >
              Manage
            </Link>
          </div>
          {!ready ? (
            <div className="mt-5 h-24 animate-pulse rounded-[10px] bg-[#f4f5f3] dark:bg-[#141416]" />
          ) : recentWebsites.length === 0 ? (
            <p className="mt-5 text-[13px] text-[#6b7280] dark:text-[#d4d4d8]">
              No websites saved yet.{" "}
              <Link
                href={ROUTES.websites}
                className="font-semibold text-[#111111] underline-offset-2 hover:underline dark:text-[#fafafa]"
              >
                Add one
              </Link>{" "}
              or run a scan from the scanner.
            </p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-2">
              {recentWebsites.map((site) => (
                <li key={site.id}>
                  <Link
                    href={`/websites/${site.id}`}
                    className="group inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-[#f4f5f3] px-3 py-2 text-[13px] font-medium text-[#111111] transition hover:border-[#c4f542]/50 hover:bg-[#eef6c4] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5] dark:hover:border-[rgba(196,245,66,0.4)] dark:hover:bg-[rgba(196,245,66,0.1)]"
                  >
                    <Globe
                      className="h-3.5 w-3.5 text-[#6b7280] group-hover:text-[#111111] dark:text-[#a1a1aa] dark:group-hover:text-[#c4f542]"
                      aria-hidden
                    />
                    <span className="max-w-[12rem] truncate">{site.display_name ?? site.domain}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[10px] border border-[#e5e7eb] bg-white p-6 shadow-sm dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)] sm:p-7">
          <h3 className="text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase("Account details")}
          </h3>
          <p className="mt-1 text-[13px] text-[#6b7280] dark:text-[#d4d4d8]">
            Information attached to this Analyzer profile.
          </p>
          <dl className="mt-5 divide-y divide-[#e5e7eb] dark:divide-[#333338]">
            {details.map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <dt className="flex items-center gap-2 text-[13px] font-medium text-[#6b7280] dark:text-[#a1a1aa]">
                  <row.icon className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                  {toHeadingCase(row.label)}
                </dt>
                <dd className="text-[14px] font-medium text-[#111111] dark:text-[#fafafa] sm:text-right">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="mt-4 rounded-[10px] border border-[#e5e7eb] bg-[#111111] p-6 text-white dark:border-[#333338] dark:bg-[#0a0a0a] sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">{toHeadingCase("Security & session")}</h3>
            <p className="mt-1 text-[13px] text-white/65 dark:text-[#a1a1aa]">
              Use reset password if you need a new credential. Sign out ends this browser session.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href={ROUTES.forgotPassword}
              className="inline-flex h-10 items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 text-[13px] font-semibold text-white transition hover:bg-white/10 dark:border-[#3f3f46] dark:bg-[#18181b] dark:hover:bg-[#27272a]"
            >
              {toHeadingCase("Reset password")}
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c4f542] px-4 text-[13px] font-semibold text-[#0a0a0a] transition hover:bg-[#b0e030]"
            >
              {toHeadingCase("Sign out")}
            </button>
          </div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {QUICK_ACTIONS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(interactiveCardLink, "!rounded-[10px] flex h-full min-h-[11.5rem] flex-col")}
          >
            <div className={cardGlowOrb} aria-hidden />
            <span
              className={cn(
                iconChip,
                "relative h-10 w-10 !rounded-[10px] transition duration-500 group-hover:scale-110 group-hover:-rotate-3",
              )}
            >
              {item.icon}
            </span>
            <h3 className="relative mt-4 text-[16px] font-semibold text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase(item.title)}
            </h3>
            <p className="relative mt-2 flex-1 text-[13px] leading-relaxed text-[#6b7280] dark:text-[#d4d4d8]">
              {item.body}
            </p>
            <span className="relative mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
              {toHeadingCase("Open")}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
            </span>
            <div className={cardAccentLine} aria-hidden />
          </Link>
        ))}
      </section>
    </AppShell>
  );
}