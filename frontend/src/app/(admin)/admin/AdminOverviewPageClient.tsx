"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  ScrollText,
  Server,
  Users,
} from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import {
  fetchAdminOverview,
  type AdminOverview,
  type AdminStatusCount,
} from "@/api/admin";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

import "./admin-overview-responsive.css";

const SHORTCUTS = [
  {
    href: ROUTES.adminUsers,
    label: "Users",
    note: "Accounts, roles, and who can sign in.",
    Icon: Users,
  },
  {
    href: ROUTES.adminAudits,
    label: "Audits",
    note: "Every store scan, including the ones still running.",
    Icon: Activity,
  },
  {
    href: ROUTES.adminSystem,
    label: "System",
    note: "Database, Redis, and the crawl pipeline.",
    Icon: Server,
  },
  {
    href: ROUTES.adminLogs,
    label: "Logs",
    note: "What admins changed, and when.",
    Icon: ScrollText,
  },
] as const;

const FAILED_AUDITS_HREF = `${ROUTES.adminAudits}?status=failed`;

const STATUS_COLORS: Record<string, string> = {
  completed: "#84cc16",
  failed: "#ef4444",
  running: "#38bdf8",
  queued: "#a78bfa",
  pending: "#f59e0b",
};

function Sparkline({
  values,
  className,
}: {
  values: Array<number | null | undefined>;
  className?: string;
}) {
  const nums = values.map((v) => (typeof v === "number" ? v : 0));
  const max = Math.max(...nums, 1);
  const w = 88;
  const h = 28;
  const points = nums
    .map((v, i) => {
      const x = nums.length <= 1 ? w / 2 : (i / (nums.length - 1)) * w;
      const y = h - (v / max) * (h - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");

  if (nums.every((n) => n === 0)) {
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className={cn("mt-3 h-7 w-[88px]", className)} aria-hidden>
        <line x1="0" y1={h / 2} x2={w} y2={h / 2} stroke="currentColor" strokeWidth="1.5" className="text-[#e5e7eb] dark:text-[#3f3f46]" />
      </svg>
    );
  }

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("mt-3 h-7 w-[88px]", className)} aria-hidden>
      <polyline
        fill="none"
        stroke="#c4f542"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

function Stat({
  label,
  value,
  hint,
  sparkline,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  sparkline?: Array<number | null>;
  href?: string;
}) {
  const body = (
    <>
      <p className="ao-stat-label">{toHeadingCase(label)}</p>
      <p className="ao-stat-value">{value}</p>
      {hint ? <p className="ao-stat-hint">{hint}</p> : null}
      {sparkline ? <Sparkline values={sparkline} /> : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className="ao-stat ao-stat--link">
        {body}
      </Link>
    );
  }

  return <div className="ao-stat">{body}</div>;
}

function OverviewSkeleton() {
  return (
    <div className="ao-skeleton" aria-hidden>
      <div className="ao-pulse-strip ao-skel-block" />
      <div className="ao-stats">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="ao-stat ao-skel-block ao-skel-stat" />
        ))}
      </div>
      <div className="ao-pair">
        <div className="ao-card ao-skel-block ao-skel-card" />
        <div className="ao-card ao-skel-block ao-skel-card" />
      </div>
      <div className="ao-pair">
        <div className="ao-card ao-skel-block ao-skel-card" />
        <div className="ao-card ao-skel-block ao-skel-card" />
      </div>
    </div>
  );
}

function dayLabel(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso.slice(5);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(d);
}

function MetricStrip({
  items,
}: {
  items: Array<{ label: string; value: string | number }>;
}) {
  return (
    <div className="ao-metric-strip">
      {items.map((item) => (
        <div key={item.label} className="ao-metric-pill">
          <p className="ao-metric-pill__label">{item.label}</p>
          <p className="ao-metric-pill__value">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

function ScansVolumeChart({ days }: { days: AdminOverview["scans_by_day"] }) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const peak = Math.max(...days.map((d) => d.count), 0);
  const max = Math.max(peak, 1);

  if (days.length === 0) {
    return (
      <p className="ao-chart-empty">No scan volume yet — graphs fill once audits run.</p>
    );
  }

  return (
    <div>
      <MetricStrip
        items={[
          { label: "7-day total", value: total },
          { label: "Peak day", value: peak },
          {
            label: "Daily avg",
            value: days.length ? (total / days.length).toFixed(1) : "0",
          },
        ]}
      />
      <ul className="ao-fail-list ao-rank-list">
        {days.map((d, idx) => {
          const pct = Math.round((d.count / max) * 100);
          return (
            <li key={d.date} className="ao-fail-row">
              <span className="ao-fail-rank">{idx + 1}</span>
              <div className="ao-fail-body">
                <div className="ao-fail-top">
                  <span className="ao-fail-name">{dayLabel(d.date)}</span>
                  <span className="ao-fail-meta">
                    {d.count} scans · {pct}%
                  </span>
                </div>
                <div className="ao-fail-track">
                  <div
                    className="ao-fail-fill ao-fail-fill--lime"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StatusMixList({ mix }: { mix: AdminStatusCount[] }) {
  const total = mix.reduce((s, m) => s + m.count, 0);
  const sorted = [...mix].sort((a, b) => b.count - a.count);

  if (sorted.length === 0 || total === 0) {
    return <p className="ao-chart-empty">No audits in the last 7 days.</p>;
  }

  return (
    <div>
      <MetricStrip
        items={[
          { label: "All audits", value: total },
          {
            label: "Completed",
            value: mix.find((m) => m.status === "completed")?.count ?? 0,
          },
          {
            label: "Failed",
            value: mix.find((m) => m.status === "failed")?.count ?? 0,
          },
        ]}
      />
      <ul className="ao-fail-list ao-rank-list">
        {sorted.map((s, idx) => {
          const pct = Math.round((s.count / total) * 100);
          const color = STATUS_COLORS[s.status] ?? "#71717a";
          return (
            <li key={s.status} className="ao-fail-row">
              <span className="ao-fail-rank">{idx + 1}</span>
              <div className="ao-fail-body">
                <div className="ao-fail-top">
                  <span className="ao-fail-name">
                    <i className="ao-status-dot" style={{ background: color }} />
                    {toHeadingCase(s.status)}
                  </span>
                  <span className="ao-fail-meta">
                    {pct}% · {s.count}
                  </span>
                </div>
                <div className="ao-fail-track">
                  <div
                    className="ao-fail-fill"
                    style={{ width: `${pct}%`, background: color }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function scoreBucketMeta(label: string) {
  const n = Number.parseInt(label, 10);
  if (!Number.isFinite(n)) {
    return { tone: "Range", color: "#c4f542" };
  }
  if (n < 40) return { tone: "Weak", color: "#ef4444" };
  if (n < 60) return { tone: "Fair", color: "#f59e0b" };
  if (n < 80) return { tone: "Good", color: "#84cc16" };
  return { tone: "Strong", color: "#22c55e" };
}

function ScoreBars({ buckets }: { buckets: AdminOverview["score_distribution"] }) {
  const total = buckets.reduce((s, b) => s + b.count, 0);
  const max = Math.max(...buckets.map((b) => b.count), 1);

  if (buckets.every((b) => b.count === 0) || total === 0) {
    return (
      <p className="ao-chart-empty">No completed scores in the last 7 days.</p>
    );
  }

  return (
    <div>
      <MetricStrip
        items={[
          { label: "Scored stores", value: total },
          {
            label: "Top bucket",
            value: [...buckets].sort((a, b) => b.count - a.count)[0]?.label ?? "—",
          },
          {
            label: "Strong (81–100)",
            value: buckets.find((b) => b.label.startsWith("81"))?.count ?? 0,
          },
        ]}
      />
      <ul className="ao-fail-list ao-rank-list">
        {buckets.map((b, idx) => {
          const pct = Math.round((b.count / total) * 100);
          const width = Math.round((b.count / max) * 100);
          const meta = scoreBucketMeta(b.label);
          return (
            <li key={b.label} className="ao-fail-row">
              <span className="ao-fail-rank">{idx + 1}</span>
              <div className="ao-fail-body">
                <div className="ao-fail-top">
                  <span className="ao-fail-name">
                    Score {b.label}
                    <em className="ao-tone-tag" style={{ color: meta.color }}>
                      {meta.tone}
                    </em>
                  </span>
                  <span className="ao-fail-meta">
                    {pct}% · {b.count}
                  </span>
                </div>
                <div className="ao-fail-track">
                  <div
                    className="ao-fail-fill"
                    style={{ width: `${width}%`, background: meta.color }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function shortError(msg: string | null | undefined, max = 96) {
  if (!msg) return "Scan failed";
  const clean = msg.replace(/^\[.*?\]\s*/, "").trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

function formatFailedWhen(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function healthTone(status: string) {
  if (status === "ok" || status === "inline") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  if (status === "error") {
    return "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300";
  }
  return "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300";
}

export default function AdminOverviewPageClient() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      try {
        const ov = await fetchAdminOverview();
        if (cancelled) return;
        setOverview(ov);
        setUpdatedAt(new Date());
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load overview");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const maxFailPct = useMemo(
    () => Math.max(...(overview?.top_failing_points.map((p) => p.pct) ?? [0]), 1),
    [overview],
  );

  const healthPills = overview?.health?.length
    ? overview.health
    : [
        { name: "DB", status: "…" },
        { name: "Redis", status: "…" },
        { name: "Worker", status: "…" },
      ];

  const healthOk = healthPills.every(
    (p) => p.status === "ok" || p.status === "inline" || p.status === "…",
  );

  return (
    <AdminShell
      title="Platform Overview"
      description="Users, scans, and health across the whole Analyzer SaaS — not a customer store report."
    >
      <div className="admin-overview">
        {error ? (
          <p className="mb-4 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </p>
        ) : null}

        {loading && !overview ? (
          <OverviewSkeleton />
        ) : (
          <>
        <div className="ao-meta-row">
          <Link
            href={ROUTES.adminSystem}
            className={cn("ao-pulse-strip", !healthOk && "ao-pulse-strip--warn")}
          >
            <span className="ao-pulse-strip__top">
              <span className="ao-pulse-strip__label">System</span>
              <span className="ao-pulse-strip__cta">
                Details
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </span>
            <span className="ao-pulse-strip__pills">
              {healthPills.map((pill) => (
                <span
                  key={pill.name}
                  className={cn("ao-pulse-pill", healthTone(pill.status))}
                >
                  {toHeadingCase(pill.name)} · {toHeadingCase(pill.status)}
                </span>
              ))}
            </span>
          </Link>
          {updatedAt ? (
            <p className="ao-updated">
              Updated{" "}
              {new Intl.DateTimeFormat(undefined, {
                hour: "numeric",
                minute: "2-digit",
                second: "2-digit",
              }).format(updatedAt)}
            </p>
          ) : null}
        </div>

        <div className="ao-stats">
          <Stat
            label="Users"
            value={overview?.users_total ?? "—"}
            hint={`${overview?.users_active ?? 0} Active`}
            sparkline={overview?.users_sparkline}
            href={ROUTES.adminUsers}
          />
          <Stat
            label="Stores"
            value={overview?.websites_total ?? "—"}
            hint="Non-Archived Websites"
            sparkline={overview?.stores_sparkline}
            href={ROUTES.adminUsers}
          />
          <Stat
            label="Scans"
            value={overview?.audits_total ?? overview?.audits_today ?? "—"}
            hint={`${overview?.audits_7d ?? 0} In 7 Days · ${overview?.audits_today ?? 0} Today`}
            sparkline={overview?.scans_sparkline}
            href={ROUTES.adminAudits}
          />
          <Stat
            label="Failed"
            value={overview?.audits_failed_7d ?? "—"}
            hint={`${overview?.audits_running ?? 0} Running · Avg ${overview?.avg_score_7d != null ? overview.avg_score_7d.toFixed(1) : "—"} (7d)`}
            sparkline={overview?.scores_sparkline}
            href={FAILED_AUDITS_HREF}
          />
        </div>

        <div className="ao-pair">
          <section className="ao-card ao-card--chart">
            <div className="ao-card-head">
              <div>
                <p className="ao-eyebrow">Volume</p>
                <h2 className="ao-title">Scans Last 7 Days</h2>
                <p className="ao-sub">
                  Shows daily demand on the platform — spot busy days and volume drops fast.
                </p>
              </div>
            </div>
            <div className="ao-chart">
              <ScansVolumeChart days={overview?.scans_by_day ?? []} />
            </div>
          </section>

          <section className="ao-card ao-card--chart">
            <div className="ao-card-head">
              <div>
                <p className="ao-eyebrow">Health mix</p>
                <h2 className="ao-title">Audit Status Mix</h2>
                <p className="ao-sub">
                  Completed vs failed vs running — one glance at pipeline health.
                </p>
              </div>
            </div>
            <div className="mt-2 min-w-0">
              <StatusMixList mix={overview?.status_mix ?? []} />
            </div>
          </section>
        </div>

        <div className="ao-pair">
          <section className="ao-card ao-card--chart">
            <div className="ao-card-head">
              <div>
                <p className="ao-eyebrow">Quality</p>
                <h2 className="ao-title">Score Distribution</h2>
                <p className="ao-sub">
                  Where store scores land (weak → strong) — quality trend, not just an average.
                </p>
              </div>
            </div>
            <div className="mt-3 min-w-0">
              <ScoreBars buckets={overview?.score_distribution ?? []} />
            </div>
          </section>

          <section className="ao-card ao-card--chart">
            <div className="ao-card-head">
              <div>
                <p className="ao-eyebrow">Product signal</p>
                <h2 className="ao-title">Top Failing Checklist Points</h2>
                <p className="ao-sub">
                  Most common missing DTC checks — fix these first to lift scores.
                </p>
              </div>
            </div>
            {(overview?.top_failing_points.length ?? 0) === 0 ? (
              <p className="ao-chart-empty">No missing checklist findings yet.</p>
            ) : (
              <ul className="ao-fail-list">
                {overview!.top_failing_points.map((p, idx) => (
                  <li key={p.code} className="ao-fail-row">
                    <span className="ao-fail-rank">{idx + 1}</span>
                    <div className="ao-fail-body">
                      <div className="ao-fail-top">
                        <span className="ao-fail-name">{toHeadingCase(p.label)}</span>
                        <span className="ao-fail-meta">
                          {p.pct}% · {p.count}
                        </span>
                      </div>
                      <div className="ao-fail-track">
                        <div
                          className="ao-fail-fill"
                          style={{ width: `${(p.pct / maxFailPct) * 100}%` }}
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className={cn("ao-card", "ao-section")}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="ao-title">Live Pipeline</h2>
              <p className="ao-sub">Queued, pending, and running scans</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#c4f542] px-2.5 py-0.5 text-[10px] font-bold text-black">
              {overview?.audits_running ?? 0} Active
            </span>
          </div>
          {(overview?.running_pipeline.length ?? 0) === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
              No scans in the pipeline right now.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5 sm:space-y-3">
              {overview!.running_pipeline.map((row) => (
                <li key={row.id}>
                  <Link
                    href={`${ROUTES.audits}/${row.id}/progress`}
                    className="block min-w-0 rounded-xl border border-[#f3f4f6] px-2.5 py-2 transition hover:border-[#c4f542]/60 hover:bg-[#f9faf8] dark:border-[#27272a] dark:hover:bg-[#1c1c1c] sm:px-3 sm:py-2.5"
                  >
                    <div className="flex items-start justify-between gap-2 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#111111] dark:text-[#fafafa]">
                          {row.domain ?? "Unknown domain"}
                        </p>
                        <p className="truncate text-[11px] text-[#6b7280] sm:text-xs dark:text-[#a1a1aa]">
                          {row.user_email ?? "—"} ·{" "}
                          <span>{toHeadingCase(row.status)}</span>
                        </p>
                      </div>
                      <span className="shrink-0 tabular-nums text-xs font-semibold text-[#111111] dark:text-[#fafafa]">
                        {row.progress}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                      <div
                        className="h-full rounded-full bg-[#c4f542] transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, row.progress))}%`,
                        }}
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cn("ao-card", "ao-section", "ao-failed")}>
          <div className="ao-failed__head">
            <div className="min-w-0">
              <h2 className="ao-title">Recent Failed Scans</h2>
              <p className="ao-sub">Domain, account, and short error</p>
            </div>
            <Link href={FAILED_AUDITS_HREF} className="ao-failed__link">
              View Failed Audits
            </Link>
          </div>
          {(overview?.recent_failed.length ?? 0) === 0 ? (
            <p className="ao-chart-empty">No failed scans in the latest page.</p>
          ) : (
            <ul className="ao-failed__list">
              {overview!.recent_failed.map((row) => (
                <li key={row.id} className="ao-failed__item">
                  <Link
                    href={`${ROUTES.audits}/${row.id}`}
                    className="ao-failed__card"
                  >
                    <div className="ao-failed__main">
                      <p className="ao-failed__domain">
                        {row.domain ?? "Unknown domain"}
                      </p>
                      <p className="ao-failed__email">
                        {row.user_email ?? "No account"}
                      </p>
                      <p className="ao-failed__error">
                        {shortError(row.error_message, 110)}
                      </p>
                    </div>
                    <div className="ao-failed__meta">
                      <span className="ao-failed__badge">
                        {toHeadingCase(row.status)}
                      </span>
                      <time
                        className="ao-failed__when"
                        dateTime={row.created_at}
                      >
                        {formatFailedWhen(row.created_at)}
                      </time>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="ao-bottom">
          <section className="ao-card">
            <h2 className="ao-title">New Signups</h2>
            <p className="ao-sub">Latest accounts on the platform</p>
            {(overview?.recent_signups.length ?? 0) === 0 ? (
              <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
                No users yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5 sm:space-y-3">
                {overview!.recent_signups.map((u) => (
                  <li key={u.id}>
                    <Link
                      href={`${ROUTES.adminUsers}/${u.id}`}
                      className="flex min-w-0 items-center gap-2 rounded-xl px-1 py-1 transition hover:bg-[#f9faf8] dark:hover:bg-[#1c1c1c] sm:gap-3"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4f542] text-[10px] font-bold text-black sm:h-9 sm:w-9 sm:text-[11px]">
                        {initials(u.full_name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#111111] dark:text-[#fafafa]">
                          {toHeadingCase(u.full_name)}
                        </p>
                        <p className="truncate text-[11px] text-[#6b7280] sm:text-xs dark:text-[#a1a1aa]">
                          {u.email}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-[#9ca3af] dark:text-[#71717a]">
                        {new Date(u.created_at).toLocaleDateString()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={ROUTES.adminUsers}
              className="mt-4 inline-block text-xs font-semibold text-[#6b7280] underline dark:text-[#a1a1aa]"
            >
              All Users
            </Link>
          </section>

          <section className="ao-card">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
              Go Deeper
            </p>
            <h2 className="ao-title mt-1">Jump To</h2>
            <p className="ao-sub">Users, audits, system, and logs</p>
            <ul className="mt-3 space-y-1.5">
              {SHORTCUTS.map((item) => {
                const Icon = item.Icon;
                return (
                  <li key={item.href}>
                    <Link href={item.href} className="ao-shortcut">
                      <span className="ao-shortcut__icon">
                        <Icon className="h-4 w-4" strokeWidth={2} aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1 text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                          {item.label}
                          <ArrowUpRight
                            className="h-3.5 w-3.5 opacity-50"
                            aria-hidden
                          />
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-[#6b7280] dark:text-[#a1a1aa]">
                          {item.note}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
