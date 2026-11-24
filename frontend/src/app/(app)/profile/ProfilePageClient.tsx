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
import { FormEvent, useEffect, useMemo, useState } from "react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { changePassword } from "@/api/auth";
import { fetchWebsites, type Website } from "@/api/websites";
import { CountUp } from "@/components/dashboard/CountUp";
import { HealthRing } from "@/components/dashboard/HealthRing";
import {
  IconHistory,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { firstName, relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";

import "./profile-responsive.css";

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
    <div className="h-[5.5rem] animate-pulse rounded-[14px] bg-[#f4f5f3] dark:bg-[#171717]" aria-hidden />
  );
}

function isNetworkError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  if (!(err instanceof Error)) return false;
  const message = err.message.toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    message.includes("network request failed") ||
    message.includes("load failed") ||
    message.includes("did not respond")
  );
}

const passwordFieldClass =
  "h-11 w-full rounded-[10px] border border-white/15 bg-white/5 px-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[#c4f542] focus:ring-4 focus:ring-[rgba(196,245,66,0.22)]";

function ChangePasswordForm({
  authProvider,
  onUpdated,
}: {
  authProvider: string;
  onUpdated: () => Promise<void>;
}) {
  const needsCurrentPassword = authProvider !== "google";
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const result = await changePassword({
        current_password: needsCurrentPassword ? currentPassword : null,
        new_password: newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess(result.message || "Password updated");
      try {
        await onUpdated();
      } catch {
        // The password is saved even if refreshing the profile fails.
      }
    } catch (err) {
      if (isNetworkError(err)) {
        setError("Could not reach the server. Check your connection and try again.");
      } else if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError("Could not update password");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 max-w-md space-y-3">
      <p className="text-[13px] leading-relaxed text-white/65">
        {needsCurrentPassword
          ? "Enter your current password, then choose a new one."
          : "This account signs in with Google. Set a password to also sign in with email."}
      </p>
      {needsCurrentPassword ? (
        <label className="block space-y-1.5">
          <span className="text-[13px] font-medium text-white/80">
            {toHeadingCase("Current password")}
          </span>
          <input
            type="password"
            name="current-password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className={passwordFieldClass}
          />
        </label>
      ) : null}
      <label className="block space-y-1.5">
        <span className="text-[13px] font-medium text-white/80">
          {toHeadingCase("New password")}
        </span>
        <input
          type="password"
          name="new-password"
          autoComplete="new-password"
          minLength={8}
          required
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          className={passwordFieldClass}
        />
      </label>
      <p className="text-[12px] text-white/45">
        Password must include at least one letter and one number.
      </p>
      <label className="block space-y-1.5">
        <span className="text-[13px] font-medium text-white/80">
          {toHeadingCase("Confirm password")}
        </span>
        <input
          type="password"
          name="confirm-password"
          autoComplete="new-password"
          minLength={8}
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={passwordFieldClass}
        />
      </label>

      {error ? (
        <p className="text-[13px] text-red-300" role="alert">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="text-[13px] font-medium text-[#c4f542]" role="status">
          {success}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 items-center justify-center rounded-full bg-[#c4f542] px-4 text-[13px] font-semibold text-[#0a0a0a] transition hover:bg-[#b0e030] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? toHeadingCase("Updating password...")
            : toHeadingCase(needsCurrentPassword ? "Update password" : "Set password")}
        </button>
        <Link
          href={ROUTES.forgotPassword}
          className="inline-flex h-10 items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 text-[13px] font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          {toHeadingCase("Reset password")}
        </Link>
      </div>
    </form>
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
  const { user, logout, refreshProfile } = useAuth();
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
        .slice(0, 8),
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
    return [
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
  const memberDays = Math.max(
    1,
    Math.round((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)),
  );

  const stats = [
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
      value: memberDays,
      hint: "Days on Analyzer",
      suffix: "d",
    },
  ] as const;

  return (
    <AppShell title="Profile" description="Your Analyzer account, identity, and workspace.">
      <div className="profile-page dash-sharp space-y-4 sm:space-y-5">
        {!user.is_verified ? (
          <section className="overflow-hidden rounded-[14px] border border-[#f59e0b]/35 bg-gradient-to-r from-[#fffbeb] via-white to-[#eef6c4] px-4 py-3.5 sm:px-5 dark:from-[#1c1508] dark:via-[#171717] dark:to-[#141416]">
            <p className="text-[13px] font-semibold text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Verify your email address")}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
              Confirm {user.email} so saved audits and website history stay securely tied to this
              profile.
            </p>
          </section>
        ) : null}

        {/* Hero */}
        <section className="pf-hero group/pf-hero">
          <div className="pf-hero__glow" aria-hidden />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex min-w-0 items-start gap-3.5 sm:items-center sm:gap-5">
              <span className="pf-avatar transition-transform duration-300 group-hover/pf-hero:scale-105">
                {initialsFor(user.full_name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase("Your profile")}
                </p>
                <h2 className="mt-0.5 break-words text-xl font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pf-hero:text-[#3f6212] sm:text-2xl dark:text-[#fafafa] dark:group-hover/pf-hero:text-[#e8ff9a]">
                  {user.full_name}
                </h2>
                <p className="mt-0.5 break-all text-[13px] text-[#6b7280] sm:break-normal sm:text-[14px] dark:text-[#d4d4d8]">
                  {user.email}
                </p>
                <p className="mt-1.5 hidden text-[13px] text-[#6b7280] sm:block dark:text-[#a1a1aa]">
                  Hi {greeting} — identity hub for scans, websites, and reports.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "pf-chip",
                      user.is_verified
                        ? "bg-[#c4f542] text-[#0a0a0a]"
                        : "bg-[#eef6c4] text-[#6b7280] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d4d4d8]",
                    )}
                  >
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                    {toHeadingCase(user.is_verified ? "Verified" : "Not verified")}
                  </span>
                  <span className="pf-chip border border-[#e5e7eb] bg-white text-[#111111] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5]">
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                  <span className="pf-chip bg-[#111111] text-[#c4f542] dark:bg-[#0a0a0a]">
                    {toHeadingCase("V1 workspace")}
                  </span>
                </div>
              </div>
            </div>

            <Link href={ROUTES.scanner} className="pf-cta shrink-0 sm:w-auto">
              <ScanSearch className="h-4 w-4" aria-hidden />
              {toHeadingCase("Analyze a website")}
            </Link>
          </div>
        </section>

        {/* Stats */}
        <div className="pf-stats">
          {!ready ? (
            <>
              <StatSkeleton />
              <StatSkeleton />
              <StatSkeleton />
              <StatSkeleton />
            </>
          ) : (
            stats.map((stat) => (
              <article
                key={stat.label}
                className={cn(
                  "pf-stat",
                  "isScore" in stat &&
                    stat.isScore &&
                    latestScore != null &&
                    "ring-1 ring-[#c4f542]/35",
                )}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase(stat.label)}
                </p>
                <p className="pf-stat__value mt-1.5 text-[1.75rem] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                  {typeof stat.value === "number" ? (
                    <>
                      <CountUp value={stat.value} />
                      {"suffix" in stat ? stat.suffix : ""}
                    </>
                  ) : (
                    stat.value
                  )}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase(stat.hint)}
                </p>
              </article>
            ))
          )}
        </div>

        {/* Activity + side panels */}
        <div className="pf-main">
          <section className="pf-panel pf-activity-panel group/pf-activity-panel flex h-full flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pf-activity-panel:text-[#3f6212] sm:text-lg dark:text-[#fafafa] dark:group-hover/pf-activity-panel:text-[#e8ff9a]">
                  {toHeadingCase("Recent activity")}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#6b7280] sm:text-[13px] dark:text-[#a1a1aa]">
                  Latest audits across your websites.
                </p>
              </div>
              <Link
                href={ROUTES.history}
                className="pf-link-chip inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#111111] sm:text-[13px] dark:text-[#f4f4f5]"
              >
                {toHeadingCase("View all")}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/pf-activity-panel:translate-x-0.5 group-hover/pf-activity-panel:-translate-y-0.5" aria-hidden />
              </Link>
            </div>

            <div className="pf-activity-body">
            {!ready ? (
              <ul className="pf-activity-list mt-4 space-y-2.5">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <li
                    key={i}
                    className="h-14 animate-pulse rounded-[12px] bg-[#f4f5f3] dark:bg-[#141416]"
                  />
                ))}
              </ul>
            ) : recentAudits.length === 0 ? (
              <div className="pf-activity-list mt-4 flex flex-1 flex-col items-center justify-center rounded-[12px] border border-dashed border-[#e5e7eb] bg-[#f4f5f3] px-4 py-8 text-center dark:border-[#3f3f46] dark:bg-[#141416]">
                <History className="mx-auto h-7 w-7 text-[#6b7280] dark:text-[#a1a1aa]" aria-hidden />
                <p className="mt-2.5 text-[14px] font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase("No audits yet")}
                </p>
                <p className="mt-1 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
                  Run your first scan and activity shows up here.
                </p>
                <Link href={ROUTES.scanner} className="pf-cta mx-auto mt-4 max-w-[12rem]">
                  {toHeadingCase("Open scanner")}
                </Link>
              </div>
            ) : (
              <ul className="pf-activity-list mt-3 divide-y divide-[#e5e7eb] dark:divide-[#333338]">
                {recentAudits.map((audit) => {
                  const score = score100(audit.overall_score);
                  const domain =
                    audit.website?.display_name ?? audit.website?.domain ?? "Website";
                  return (
                    <li key={audit.id}>
                      <Link
                        href={auditOpenPath(audit)}
                        className="group/pf-activity-row relative flex items-center justify-between gap-3 rounded-[10px] py-3.5 transition-all duration-300 hover:-translate-y-px hover:bg-[#fcfef6] hover:shadow-[inset_3px_0_0_#c4f542] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[inset_3px_0_0_rgba(196,245,66,0.55)]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-[#111111] transition-colors duration-300 group-hover/pf-activity-row:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/pf-activity-row:text-[#e8ff9a]">
                            {domain}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                            {relativeTime(audit.finished_at ?? audit.created_at)} ·{" "}
                            <span className="capitalize">{audit.status}</span>
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex min-w-[2.75rem] shrink-0 items-center justify-center rounded-full px-2.5 py-1 text-[12px] font-semibold transition-transform duration-300 group-hover/pf-activity-row:scale-110",
                            scoreTone(score),
                          )}
                        >
                          {score == null ? "—" : `${score}`}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            </div>
          </section>

          <div className="pf-side">
            <section className="pf-panel group/pf-health">
              <h3 className="text-base font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pf-health:text-[#3f6212] sm:text-lg dark:text-[#fafafa] dark:group-hover/pf-health:text-[#e8ff9a]">
                {toHeadingCase("Health snapshot")}
              </h3>
              <p className="mt-0.5 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
                Latest completed audit score.
              </p>
              <div className="mt-3 flex flex-col items-center rounded-[12px] bg-[#f4f5f3] px-3 py-5 transition-all duration-300 group-hover/pf-health:border group-hover/pf-health:border-[#c4f542]/25 group-hover/pf-health:bg-[#eef6c4]/35 group-hover/pf-health:shadow-[0_8px_24px_rgba(196,245,66,0.12)] dark:bg-[#141416] dark:group-hover/pf-health:bg-[#1a1c1a] dark:group-hover/pf-health:shadow-[0_0_28px_rgba(196,245,66,0.1)]">
                <HealthRing
                  value={ready ? latestScore : null}
                  size={132}
                  label={latestCompleted ? "Latest" : "Ready"}
                />
                <p className="mt-2 max-w-full truncate text-center text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                  {latestCompleted?.website?.domain ?? toHeadingCase("No completed audit yet")}
                </p>
              </div>
            </section>

            <section className="pf-panel group/pf-milestones">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#c4f542] transition-transform duration-300 group-hover/pf-milestones:scale-110" aria-hidden />
                <h3 className="text-base font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pf-milestones:text-[#3f6212] sm:text-lg dark:text-[#fafafa] dark:group-hover/pf-milestones:text-[#e8ff9a]">
                  {toHeadingCase("Milestones")}
                </h3>
              </div>
              <ul className="mt-3 space-y-2">
                {milestones.map((item) => (
                  <li
                    key={item.label}
                    className={cn(
                      "group/pf-milestone flex items-start gap-2.5 rounded-[12px] border px-2.5 py-2 transition-all duration-300 hover:-translate-y-px",
                      "hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.2)]",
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
                      <p className="text-[12px] font-semibold text-[#111111] dark:text-[#fafafa]">
                        {toHeadingCase(item.label)}
                      </p>
                      <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">{item.hint}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Websites + account */}
        <div className="pf-lower">
          <section className="pf-panel group/pf-websites">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pf-websites:text-[#3f6212] sm:text-lg dark:text-[#fafafa] dark:group-hover/pf-websites:text-[#e8ff9a]">
                  {toHeadingCase("Your websites")}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
                  Stores linked to this profile.
                </p>
              </div>
              <Link
                href={ROUTES.websites}
                className="pf-link-chip shrink-0 text-[12px] font-semibold text-[#111111] sm:text-[13px] dark:text-[#f4f4f5]"
              >
                Manage
              </Link>
            </div>
            {!ready ? (
              <div className="mt-4 h-20 animate-pulse rounded-[12px] bg-[#f4f5f3] dark:bg-[#141416]" />
            ) : recentWebsites.length === 0 ? (
              <p className="mt-4 text-[13px] text-[#6b7280] dark:text-[#a1a1aa]">
                No websites saved yet.{" "}
                <Link
                  href={ROUTES.websites}
                  className="font-semibold text-[#111111] underline-offset-2 hover:underline dark:text-[#fafafa]"
                >
                  Add one
                </Link>{" "}
                or run a scan.
              </p>
            ) : (
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {recentWebsites.map((site) => (
                  <li key={site.id} className="min-w-0 max-w-full">
                    <Link
                      href={`/websites/${site.id}`}
                      className="group/ws-chip inline-flex max-w-full items-center gap-2 rounded-full border border-[#e5e7eb] bg-[#f4f5f3] px-3 py-2 text-[12px] font-medium text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/50 hover:bg-[#eef6c4] hover:shadow-[0_6px_16px_rgba(196,245,66,0.15)] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5] dark:hover:border-[rgba(196,245,66,0.4)] dark:hover:bg-[rgba(196,245,66,0.1)]"
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0 text-[#6b7280] transition-transform duration-300 group-hover/ws-chip:scale-110 dark:text-[#a1a1aa]" aria-hidden />
                      <span className="truncate">{site.display_name ?? site.domain}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="pf-panel group/pf-account">
            <h3 className="text-base font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pf-account:text-[#3f6212] sm:text-lg dark:text-[#fafafa] dark:group-hover/pf-account:text-[#e8ff9a]">
              {toHeadingCase("Account details")}
            </h3>
            <p className="mt-0.5 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
              Information on this Analyzer profile.
            </p>
            <dl className="mt-3.5 divide-y divide-[#e5e7eb] dark:divide-[#333338]">
              {details.map((row) => (
                <div
                  key={row.label}
                  className="group/pf-detail flex flex-col gap-0.5 rounded-lg px-1 py-3 transition-colors duration-300 hover:bg-[#fafaf9] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-4 dark:hover:bg-[#141416]"
                >
                  <dt className="flex items-center gap-2 text-[12px] font-medium text-[#6b7280] dark:text-[#a1a1aa]">
                    <row.icon className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
                    {toHeadingCase(row.label)}
                  </dt>
                  <dd className="break-all text-[13px] font-medium text-[#111111] min-[420px]:text-right dark:text-[#fafafa]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Security */}
        <section className="pf-security group/pf-security transition-all duration-300 hover:border-[#c4f542]/30 dark:hover:border-[rgba(196,245,66,0.25)]">
          <div className="pf-security__row">
            <div className="min-w-0">
              <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                {toHeadingCase("Security & session")}
              </h3>
              <p className="mt-1 text-[12px] text-white/65 sm:text-[13px] dark:text-[#a1a1aa]">
                Change password here, or use reset email if you forgot it. Sign out ends this
                browser session.
              </p>
            </div>
            <div className="pf-security__btns mt-3 flex flex-col gap-2 sm:mt-0">
              <Link href={ROUTES.forgotPassword} className="pf-btn pf-btn--ghost">
                {toHeadingCase("Reset password")}
              </Link>
              <button type="button" onClick={() => void logout()} className="pf-btn pf-btn--lime">
                {toHeadingCase("Sign out")}
              </button>
            </div>
          </div>
          <div className="mt-5 border-t border-white/15 pt-5">
            <ChangePasswordForm
              authProvider={user.auth_provider}
              onUpdated={refreshProfile}
            />
          </div>
        </section>

        {/* Quick actions */}
        <section className="pf-actions">
          {QUICK_ACTIONS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group/pf-action flex min-h-0 flex-col rounded-[14px] border border-[#e5e7eb] bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#c4f542]/45 hover:shadow-[0_16px_36px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:shadow-[0_18px_40px_rgba(196,245,66,0.08)] sm:p-5"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542] shadow-[0_4px_12px_rgba(196,245,66,0.2)] transition-all duration-300 group-hover/pf-action:scale-110 group-hover/pf-action:shadow-[0_6px_16px_rgba(196,245,66,0.35)] dark:bg-[#0a0a0a]">
                {item.icon}
              </span>
              <h3 className="mt-3 text-[15px] font-semibold text-[#111111] transition-colors duration-300 group-hover/pf-action:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/pf-action:text-[#e8ff9a]">
                {toHeadingCase(item.title)}
              </h3>
              <p className="mt-1.5 flex-1 text-[12px] leading-relaxed text-[#6b7280] sm:text-[13px] dark:text-[#a1a1aa]">
                {item.body}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                {toHeadingCase("Open")}
                <ArrowRight
                  className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
