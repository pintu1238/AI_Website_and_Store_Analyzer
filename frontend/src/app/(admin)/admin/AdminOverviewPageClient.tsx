"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";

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
}: {
  label: string;
  value: string | number;
  hint?: string;
  sparkline?: Array<number | null>;
}) {
  return (
    <div className="ao-stat">
      <p className="ao-stat-label">{toHeadingCase(label)}</p>
      <p className="ao-stat-value">{value}</p>
      {hint ? <p className="ao-stat-hint">{hint}</p> : null}
      {sparkline ? <Sparkline values={sparkline} /> : null}
    </div>
  );
}

function ScansLineChart({
  days,
  gradientId,
}: {
  days: AdminOverview["scans_by_day"];
  gradientId: string;
}) {
  const w = 520;
  const h = 140;
  const pad = { t: 12, r: 8, b: 24, l: 24 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const max = Math.max(...days.map((d) => d.count), 1);

  if (days.length === 0) {
    return (
      <p className="flex h-[140px] items-center justify-center text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        No scan volume yet.
      </p>
    );
  }

  const xs = days.map((_, i) =>
    days.length === 1 ? pad.l + innerW / 2 : pad.l + (i / (days.length - 1)) * innerW,
  );
  const ys = days.map((d) => pad.t + innerH - (d.count / max) * innerH);
  const line = ys.map((y, i) => `${i === 0 ? "M" : "L"} ${xs[i]} ${y}`).join(" ");
  const area = `${line} L ${xs[xs.length - 1]} ${pad.t + innerH} L ${xs[0]} ${pad.t + innerH} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-[110px] w-full max-w-full sm:h-[140px]"
      role="img"
      aria-label="Scans last 7 days"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#c4f542" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#c4f542" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((t) => {
        const y = pad.t + innerH * (1 - t);
        return (
          <line
            key={t}
            x1={pad.l}
            x2={w - pad.r}
            y1={y}
            y2={y}
            stroke="currentColor"
            className="text-[#e5e7eb] dark:text-[#3f3f46]"
            strokeWidth="1"
          />
        );
      })}
      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke="#c4f542" strokeWidth="2.5" strokeLinecap="round" />
      {days.map((d, i) => (
        <text
          key={d.date}
          x={xs[i]}
          y={h - 6}
          textAnchor="middle"
          fill="currentColor"
          fontSize="10"
          className="text-[#9ca3af] dark:text-[#71717a]"
        >
          {d.date.slice(5)}
        </text>
      ))}
    </svg>
  );
}

function StatusDonut({ mix }: { mix: AdminStatusCount[] }) {
  const total = mix.reduce((s, m) => s + m.count, 0) || 1;
  const size = 148;
  const cx = size / 2;
  const cy = size / 2;
  const stroke = 14;
  const r = (size - stroke) / 2 - 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const segments = mix.map((m) => {
    const len = (m.count / total) * c;
    const seg = {
      ...m,
      dash: `${len} ${c - len}`,
      offset,
      color: STATUS_COLORS[m.status] ?? "#71717a",
      pct: Math.round((m.count / total) * 100),
    };
    offset += len;
    return seg;
  });

  if (mix.length === 0) {
    return (
      <p className="flex h-[160px] items-center justify-center text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        No audits in the last 7 days.
      </p>
    );
  }

  return (
    <div className="ao-donut">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="ao-donut-svg"
        aria-hidden
      >
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          {segments.map((s) => (
            <circle
              key={s.status}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={s.dash}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
            />
          ))}
        </g>
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="currentColor"
          fontSize="26"
          fontWeight="600"
          className="text-[#111111] dark:text-[#fafafa]"
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 18}
          textAnchor="middle"
          fill="currentColor"
          fontSize="9"
          className="text-[#9ca3af] dark:text-[#71717a]"
        >
          7d Audits
        </text>
      </svg>
      <ul className="ao-donut-legend">
        {segments.map((s) => (
          <li
            key={s.status}
            className="min-w-0 rounded-xl border border-[#e5e7eb] bg-white px-2.5 py-2.5 dark:border-[#27272a] dark:bg-[#1c1c1c] sm:px-3 sm:py-3"
          >
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-wide !text-[#111111] sm:text-[11px] dark:!text-[#fafafa]">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="truncate !text-[#111111] dark:!text-[#fafafa]">
                {toHeadingCase(s.status)}
              </span>
            </div>
            <p className="mt-1.5 text-lg font-bold tabular-nums !text-[#111111] sm:mt-2 sm:text-xl dark:!text-[#fafafa]">
              {s.count}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e8ebe4] dark:bg-[#27272a]">
              <div
                className="h-full rounded-full"
                style={{ width: `${s.pct}%`, background: s.color }}
              />
            </div>
            <p className="mt-1 text-[10px] font-bold tabular-nums !text-[#111111] dark:!text-[#a1a1aa]">
              {s.pct}% Of 7d
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreBars({ buckets }: { buckets: AdminOverview["score_distribution"] }) {
  const max = Math.max(...buckets.map((b) => b.count), 1);
  if (buckets.every((b) => b.count === 0)) {
    return (
      <p className="py-8 text-center text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        No completed scores in the last 7 days.
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {buckets.map((b) => (
        <li key={b.label}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-[#111111] dark:text-[#fafafa]">{b.label}</span>
            <span className="tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">{b.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
            <div
              className="h-full rounded-full bg-[#c4f542]"
              style={{ width: `${(b.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function shortError(msg: string | null | undefined) {
  if (!msg) return "Scan failed";
  const clean = msg.replace(/^\[.*?\]\s*/, "").trim();
  return clean.length > 72 ? `${clean.slice(0, 72)}…` : clean;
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
  const gradientId = useId().replace(/:/g, "");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const ov = await fetchAdminOverview();
        if (!cancelled) setOverview(ov);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load overview");
        }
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

  return (
    <AdminShell
      title="Platform Overview"
      description="Users, scans, and health across the whole Analyzer SaaS — not a customer store report."
    >
      <div className="admin-overview">
        {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

        <div className="ao-stats">
          <Stat
            label="Users"
            value={overview?.users_total ?? "—"}
            hint={`${overview?.users_active ?? 0} Active`}
            sparkline={overview?.users_sparkline}
          />
          <Stat
            label="Stores"
            value={overview?.websites_total ?? "—"}
            hint="Non-Archived Websites"
            sparkline={overview?.stores_sparkline}
          />
          <Stat
            label="Scans Today"
            value={overview?.audits_today ?? "—"}
            hint={`${overview?.audits_7d ?? 0} In 7 Days`}
            sparkline={overview?.scans_sparkline}
          />
          <Stat
            label="Avg Score (7d)"
            value={
              overview?.avg_score_7d != null
                ? overview.avg_score_7d.toFixed(1)
                : "—"
            }
            hint={`${overview?.audits_failed_7d ?? 0} Failed · ${overview?.audits_running ?? 0} Running`}
            sparkline={overview?.scores_sparkline}
          />
        </div>

        <div className="ao-pair">
          <section className="ao-card">
            <h2 className="ao-title">Scans Last 7 Days</h2>
            <p className="ao-sub">Daily audit volume across the platform</p>
            <div className="ao-chart">
              <ScansLineChart
                days={overview?.scans_by_day ?? []}
                gradientId={gradientId}
              />
            </div>
          </section>

          <section className="ao-card">
            <h2 className="ao-title">Audit Status Mix</h2>
            <p className="ao-sub">Last 7 days by status</p>
            <div className="mt-2 min-w-0">
              <StatusDonut mix={overview?.status_mix ?? []} />
            </div>
          </section>
        </div>

        <div className="ao-pair">
          <section className="ao-card">
            <h2 className="ao-title">Score Distribution</h2>
            <p className="ao-sub">Completed audits in the last 7 days</p>
            <div className="mt-3 min-w-0">
              <ScoreBars buckets={overview?.score_distribution ?? []} />
            </div>
          </section>

          <section className="ao-card">
            <h2 className="ao-title">Top Failing Checklist Points</h2>
            <p className="ao-sub">Most common missing DTC patterns (7d)</p>
            {(overview?.top_failing_points.length ?? 0) === 0 ? (
              <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
                No missing checklist findings yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5 sm:space-y-3">
                {overview!.top_failing_points.map((p) => (
                  <li key={p.code} className="min-w-0">
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                      <span className="min-w-0 truncate font-medium text-[#111111] dark:text-[#fafafa]">
                        {toHeadingCase(p.label)}
                      </span>
                      <span className="shrink-0 tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">
                        {p.pct}% · {p.count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                      <div
                        className="h-full rounded-full bg-[#ef4444]/80"
                        style={{ width: `${(p.pct / maxFailPct) * 100}%` }}
                      />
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
                <li
                  key={row.id}
                  className="min-w-0 rounded-xl border border-[#f3f4f6] px-2.5 py-2 dark:border-[#27272a] sm:px-3 sm:py-2.5"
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
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cn("ao-card", "ao-section")}>
          <div className="flex flex-col gap-2 min-[425px]:flex-row min-[425px]:items-start min-[425px]:justify-between">
            <div className="min-w-0">
              <h2 className="ao-title">Recent Failed Scans</h2>
              <p className="ao-sub">Domain, account, and short error</p>
            </div>
            <Link
              href={ROUTES.adminAudits}
              className="shrink-0 text-xs font-semibold text-[#6b7280] underline dark:text-[#a1a1aa]"
            >
              View All Audits
            </Link>
          </div>
          {(overview?.recent_failed.length ?? 0) === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
              No failed scans in the latest page.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#f3f4f6] dark:divide-[#27272a]">
              {overview!.recent_failed.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col gap-2 py-3 text-sm min-[425px]:flex-row min-[425px]:items-start min-[425px]:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-all font-medium text-[#111111] dark:text-[#fafafa]">
                      {row.domain ?? "Unknown domain"}
                    </p>
                    <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                      {row.user_email}
                    </p>
                    <p className="mt-1 break-words text-xs text-[#9ca3af] dark:text-[#71717a]">
                      {shortError(row.error_message)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-row items-center gap-2 min-[425px]:flex-col min-[425px]:items-end">
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300">
                      {toHeadingCase(row.status)}
                    </span>
                    <span className="text-[10px] text-[#9ca3af] dark:text-[#71717a]">
                      {new Date(row.created_at).toLocaleString()}
                    </span>
                  </div>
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
                  <li key={u.id} className="flex min-w-0 items-center gap-2 sm:gap-3">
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
            <h2 className="ao-title">System Health</h2>
            <p className="ao-sub">Quick status — full detail on System</p>
            <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
              {(overview?.health.length
                ? overview.health
                : [
                    { name: "DB", status: "…" },
                    { name: "Redis", status: "…" },
                    { name: "Worker", status: "…" },
                  ]
              ).map((pill) => (
                <span
                  key={pill.name}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide sm:px-3 sm:py-1.5 sm:text-[11px]",
                    healthTone(pill.status),
                  )}
                >
                  {toHeadingCase(pill.name)} · {toHeadingCase(pill.status)}
                </span>
              ))}
            </div>
            <Link
              href={ROUTES.adminSystem}
              className="mt-4 inline-block text-xs font-semibold text-[#6b7280] underline sm:mt-5 dark:text-[#a1a1aa]"
            >
              Open System
            </Link>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
