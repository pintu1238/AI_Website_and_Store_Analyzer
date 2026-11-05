"use client";

import { useMemo } from "react";
import { Activity, AlertTriangle, Gauge, PieChart as PieIcon } from "lucide-react";

import type { Audit } from "@/api/audits";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  if (n > 0 && n <= 1) return Math.round(n * 100);
  return Math.round(Math.min(100, Math.max(0, n)));
}

const CARD = cn(
  "group relative flex flex-col overflow-hidden rounded-[16px]",
  "border border-[#e8ebe4] bg-white",
  "shadow-[0_1px_0_rgba(17,17,17,0.04),0_12px_32px_rgba(17,17,17,0.06)]",
  "transition-[transform,box-shadow,border-color] duration-300",
  "hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:shadow-[0_16px_40px_rgba(17,17,17,0.09)]",
  "dark:border-[#333338] dark:bg-[#18181b]",
  "dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
  "dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)]",
);

type Slice = { key: string; label: string; value: number; color: string; hint: string };

function ScoreMixDonut({ slices }: { slices: Slice[] }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const r = 62;
  const stroke = 26;
  const circumference = 2 * Math.PI * r;

  if (total <= 0) {
    return (
      <div className="flex h-[168px] w-full items-center justify-center rounded-[12px] bg-[#fafaf9] text-sm text-[#6b7280] dark:bg-[#141416] dark:text-[#a1a1aa]">
        No scored audits yet.
      </div>
    );
  }

  let offset = 0;
  const arcs = slices
    .filter((s) => s.value > 0)
    .map((slice) => {
      const len = (slice.value / total) * circumference;
      const node = { ...slice, len, offset };
      offset += len;
      return node;
    });

  return (
    <div className="relative mx-auto h-[168px] w-[168px] shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block -rotate-90" aria-hidden>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#f0f1ef"
          strokeWidth={stroke}
          className="dark:stroke-[#27272a]"
        />
        {arcs.map((arc) => (
          <circle
            key={arc.key}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={arc.color}
            strokeWidth={stroke}
            strokeLinecap="butt"
            strokeDasharray={`${arc.len} ${circumference}`}
            strokeDashoffset={-arc.offset}
          />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-[30%] flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#18181b]">
        <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#111111] dark:text-[#fafafa]">
          {total}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af]">
          Audits
        </span>
      </div>
    </div>
  );
}

function HealthGauge({
  value,
  target,
  previous,
}: {
  value: number | null;
  target: number;
  previous: number | null;
}) {
  const clamp = value == null ? 0 : Math.max(0, Math.min(100, value));
  const delta = value != null && previous != null ? value - previous : null;
  const onTrack = value != null && value >= target;
  const size = 176;
  const r = 68;
  const stroke = 14;
  const c = 2 * Math.PI * r;
  const progress = (clamp / 100) * c;
  const targetLen = (target / 100) * c;

  return (
    <div className="flex w-full flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative mx-auto h-[176px] w-[176px] shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-[#f0f1ef] dark:text-[#27272a]"
          />
          {/* Target marker ring hint */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray={`3 ${c}`}
            strokeDashoffset={-targetLen}
            opacity="0.55"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#c4f542"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${progress} ${c}`}
            className="drop-shadow-[0_0_12px_rgba(196,245,66,0.35)] transition-[stroke-dasharray] duration-700"
          />
        </svg>
        <div className="pointer-events-none absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(17,17,17,0.04)] dark:bg-[#141416] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
          <span className="text-[2rem] font-semibold leading-none tracking-tight text-[#111111] dark:text-[#fafafa]">
            {value == null ? "—" : clamp}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ca3af]">
            / 100
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div
          className={cn(
            "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold",
            value == null
              ? "bg-[#f4f5f3] text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]"
              : onTrack
                ? "bg-[#eef6c4] text-[#3f6212] dark:bg-[rgba(196,245,66,0.15)] dark:text-[#c4f542]"
                : "bg-[#fff7ed] text-[#9a3412] dark:bg-[rgba(245,158,11,0.14)] dark:text-[#fcd34d]",
          )}
        >
          {value == null ? "No score yet" : onTrack ? "On track vs target" : "Below target"}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-[12px] border border-[#eef0ea] bg-[#fafaf9] px-2.5 py-3 text-center dark:border-[#2a2a2a] dark:bg-[#141416]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#a1a1aa]">
              Target
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
              {target}
            </p>
          </div>
          <div className="rounded-[12px] border border-[#eef0ea] bg-[#fafaf9] px-2.5 py-3 text-center dark:border-[#2a2a2a] dark:bg-[#141416]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#a1a1aa]">
              Previous
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
              {previous == null ? "—" : previous}
            </p>
          </div>
          <div className="rounded-[12px] border border-[#eef0ea] bg-[#fafaf9] px-2.5 py-3 text-center dark:border-[#2a2a2a] dark:bg-[#141416]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#a1a1aa]">
              Change
            </p>
            <p
              className={cn(
                "mt-1 text-lg font-semibold tabular-nums",
                delta == null
                  ? "text-[#6b7280]"
                  : delta >= 0
                    ? "text-[#3f6212] dark:text-[#c4f542]"
                    : "text-[#b91c1c] dark:text-[#fca5a5]",
              )}
            >
              {delta == null ? "—" : `${delta > 0 ? "+" : ""}${delta}`}
            </p>
          </div>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#f0f1ef] dark:bg-[#27272a]">
          <div
            className="h-full rounded-full bg-[#c4f542] transition-[width] duration-700"
            style={{ width: `${clamp}%` }}
          />
        </div>
        <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
          Progress to 100 · target marker at {target}
        </p>
      </div>
    </div>
  );
}

function AuditActivityChart({ audits }: { audits: Audit[] }) {
  const days = useMemo(() => {
    const out: { label: string; count: number; key: string }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const count = audits.filter((a) => {
        const t = new Date(a.finished_at ?? a.created_at).getTime();
        return t >= d.getTime() && t < next.getTime();
      }).length;
      out.push({
        key: d.toISOString(),
        label: d.toLocaleDateString(undefined, { weekday: "short" }),
        count,
      });
    }
    return out;
  }, [audits]);

  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const avg = Math.round((total / days.length) * 10) / 10;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="mb-4 grid shrink-0 grid-cols-3 gap-2">
        <div className="rounded-[5px] border border-[#eef0ea] bg-[#fafaf9] px-3 py-2.5 dark:border-[#2a2a2a] dark:bg-[#141416]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#a1a1aa]">
            Total
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
            {total}
          </p>
        </div>
        <div className="rounded-[5px] border border-[#eef0ea] bg-[#fafaf9] px-3 py-2.5 dark:border-[#2a2a2a] dark:bg-[#141416]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#a1a1aa]">
            Peak
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
            {max}
          </p>
        </div>
        <div className="rounded-[5px] border border-[#eef0ea] bg-[#fafaf9] px-3 py-2.5 dark:border-[#2a2a2a] dark:bg-[#141416]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6b7280] dark:text-[#a1a1aa]">
            Daily avg
          </p>
          <p className="mt-0.5 text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
            {avg}
          </p>
        </div>
      </div>

      <div className="flex min-h-[220px] flex-1 flex-col rounded-[5px] border border-[#eef0ea] bg-[#fafaf9] px-3 py-4 dark:border-[#2a2a2a] dark:bg-[#141416] sm:px-4">
        <div className="flex min-h-0 flex-1 items-end gap-2 sm:gap-2.5">
          {days.map((day, index) => {
            const pct = day.count === 0 ? 0 : Math.max(12, (day.count / max) * 100);
            const isPeak = day.count === max && day.count > 0;
            return (
              <div
                key={day.key}
                className={cn(
                  "flex h-full min-w-0 flex-1 flex-col items-center gap-2",
                  "dash-in",
                  `dash-d${Math.min(index + 1, 6)}`,
                )}
              >
                <span
                  className={cn(
                    "shrink-0 text-[11px] font-semibold tabular-nums",
                    isPeak ? "text-[#111111] dark:text-[#c4f542]" : "text-[#6b7280] dark:text-[#a1a1aa]",
                  )}
                >
                  {day.count}
                </span>
                <div className="relative flex w-full min-h-0 flex-1 items-end justify-center">
                  <div className="absolute inset-x-[18%] inset-y-0 rounded-[5px] bg-[#eef0ea] dark:bg-[#27272a]" />
                  <div
                    className={cn(
                      "relative z-[1] w-[64%] rounded-[5px] transition-[height] duration-500",
                      isPeak
                        ? "bg-[#c4f542] shadow-[0_8px_18px_rgba(196,245,66,0.35)]"
                        : day.count === 0
                          ? "bg-[#d4d4d8] dark:bg-[#3f3f46]"
                          : "bg-[#111111] dark:bg-[#e4e4e7]",
                    )}
                    style={{ height: day.count === 0 ? "6%" : `${pct}%` }}
                    title={`${day.label}: ${day.count}`}
                  />
                </div>
                <span
                  className={cn(
                    "shrink-0 text-[10px] font-semibold",
                    isPeak ? "text-[#111111] dark:text-[#fafafa]" : "text-[#9ca3af]",
                  )}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function IssuesSeverityPanel({ audits }: { audits: Audit[] }) {
  const rows = useMemo(() => {
    const bucket: Record<string, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
    for (const audit of audits) {
      for (const finding of audit.findings_preview ?? []) {
        const key = String(finding.severity ?? "medium").toLowerCase();
        if (key in bucket) bucket[key] += 1;
        else bucket.medium += 1;
      }
    }
    return [
      { key: "critical", label: "Critical", value: bucket.critical, color: "#dc2626" },
      { key: "high", label: "High", value: bucket.high, color: "#f59e0b" },
      { key: "medium", label: "Medium", value: bucket.medium, color: "#2563eb" },
      { key: "low", label: "Low", value: bucket.low, color: "#65a30d" },
    ];
  }, [audits]);

  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">From recent audit previews</p>
        <p className="text-[12px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
          {total} total
        </p>
      </div>
      <ul className="flex flex-col gap-2.5">
        {rows.map((row, index) => {
          const pct = total > 0 ? Math.round((row.value / total) * 100) : 0;
          return (
            <li
              key={row.key}
              className={cn(
                "rounded-[12px] border border-[#eef0ea] bg-[#fafaf9] px-3.5 py-3 dark:border-[#2a2a2a] dark:bg-[#141416]",
                "dash-in",
                `dash-d${index + 1}`,
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-white shadow-sm"
                    style={{ backgroundColor: row.color }}
                  >
                    {row.value}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                      {toHeadingCase(row.label)}
                    </p>
                    <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">{pct}% of findings</p>
                  </div>
                </div>
                <span className="text-[13px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                  {pct}%
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#eef0ea] dark:bg-[#27272a]">
                <div
                  className="h-full rounded-full transition-[width] duration-700"
                  style={{
                    width: `${row.value > 0 ? Math.max(8, (row.value / max) * 100) : 0}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CardHeader({
  icon: Icon,
  title,
  subtitle,
  iconClass,
}: {
  icon: typeof PieIcon;
  title: string;
  subtitle?: string;
  iconClass: string;
}) {
  return (
    <header className="relative mb-4 flex items-start gap-3">
      <span
        className={cn(
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border",
          iconClass,
        )}
      >
        <Icon className="h-[18px] w-[18px]" {...lucideDefaults} />
      </span>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          {toHeadingCase(title)}
        </h3>
        {subtitle ? (
          <p className="mt-0.5 text-[12px] leading-5 text-[#6b7280] dark:text-[#a1a1aa]">{subtitle}</p>
        ) : null}
      </div>
    </header>
  );
}

type DashboardAnalyticsChartsSectionProps = {
  audits: Audit[];
  ready: boolean;
};

export function DashboardAnalyticsChartsSection({
  audits,
  ready,
}: DashboardAnalyticsChartsSectionProps) {
  const scoreBands = useMemo(() => {
    const scored = audits
      .map((a) => score100(a.overall_score))
      .filter((v): v is number => v != null);
    let good = 0;
    let fair = 0;
    let weak = 0;
    for (const s of scored) {
      if (s >= 80) good += 1;
      else if (s >= 50) fair += 1;
      else weak += 1;
    }
    return [
      {
        key: "good",
        label: "Good",
        hint: "80+",
        value: good,
        color: "#14b8a6",
      },
      {
        key: "fair",
        label: "Fair",
        hint: "50–79",
        value: fair,
        color: "#6366f1",
      },
      {
        key: "weak",
        label: "Needs work",
        hint: "Below 50",
        value: weak,
        color: "#f59e0b",
      },
    ] satisfies Slice[];
  }, [audits]);

  const bandTotal = scoreBands.reduce((sum, b) => sum + b.value, 0);

  const avgScore = useMemo(() => {
    const scored = audits
      .map((a) => score100(a.overall_score))
      .filter((v): v is number => v != null);
    if (scored.length === 0) return null;
    return Math.round(scored.reduce((sum, v) => sum + v, 0) / scored.length);
  }, [audits]);

  const previousAvg = useMemo(() => {
    const completed = audits
      .filter((a) => a.status === "completed" && a.overall_score != null)
      .sort(
        (a, b) =>
          new Date(b.finished_at ?? b.created_at).getTime() -
          new Date(a.finished_at ?? a.created_at).getTime(),
      );
    if (completed.length < 2) return null;
    const older = completed.slice(Math.ceil(completed.length / 2));
    if (older.length === 0) return null;
    const vals = older
      .map((a) => score100(a.overall_score))
      .filter((v): v is number => v != null);
    if (!vals.length) return null;
    return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  }, [audits]);

  return (
    <section className="mt-5 dash-in" aria-label="Analytics charts">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
            Analytics
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase("Workspace performance signals")}
          </h2>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {/* 1 — Score mix: donut + legend side by side */}
        <article className={cn(CARD, "dash-in dash-d1 h-full p-5 sm:p-6")}>
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#c4f542]/15 blur-3xl dark:bg-[#c4f542]/08"
            aria-hidden
          />
          <CardHeader
            icon={PieIcon}
            title="Score health mix"
            subtitle="How completed audits land across health bands."
            iconClass="border-[#99f6e4] bg-[#f0fdfa] text-[#0f766e] dark:border-[rgba(45,212,191,0.25)] dark:bg-[rgba(45,212,191,0.1)] dark:text-[#5eead4]"
          />
          <div className="relative grid items-center gap-5 sm:grid-cols-[auto_1fr]">
            {ready ? (
              <ScoreMixDonut slices={scoreBands} />
            ) : (
              <div className="mx-auto h-[168px] w-[168px] animate-pulse rounded-full bg-[#f4f5f3] dark:bg-[#141416]" />
            )}
            <ul className="min-w-0 divide-y divide-[#eef0ea] dark:divide-[#2a2a2a]">
              {scoreBands.map((band) => {
                const pct = bandTotal > 0 ? Math.round((band.value / bandTotal) * 100) : 0;
                return (
                  <li
                    key={band.key}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-black/0"
                        style={{ backgroundColor: band.color, boxShadow: `0 0 0 4px ${band.color}22` }}
                        aria-hidden
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                          {toHeadingCase(band.label)}
                        </p>
                        <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">{band.hint}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                        {ready ? band.value : "—"}
                      </p>
                      <p className="text-[11px] font-medium tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">
                        {ready ? `${pct}%` : "—"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </article>

        {/* 2 — Gauge fills card */}
        <article className={cn(CARD, "dash-in dash-d2 h-full p-5 sm:p-6")}>
          <div
            className="pointer-events-none absolute -left-12 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full bg-[#2563eb]/10 blur-3xl dark:bg-[#2563eb]/10"
            aria-hidden
          />
          <CardHeader
            icon={Gauge}
            title="Workspace health score"
            subtitle="Average checklist score across completed audits."
            iconClass="border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8] dark:border-[rgba(37,99,235,0.3)] dark:bg-[rgba(37,99,235,0.12)] dark:text-[#93c5fd]"
          />
          <div className="relative w-full">
            {ready ? (
              <HealthGauge value={avgScore} target={80} previous={previousAvg} />
            ) : (
              <div className="h-[200px] w-full animate-pulse rounded-[5px] bg-[#f4f5f3] dark:bg-[#141416]" />
            )}
          </div>
        </article>

        {/* 3 — Full-width activity bars */}
        <article
          className={cn(
            CARD,
            "dash-in dash-d3 flex h-full !rounded-[5px] flex-col p-5 sm:p-6",
          )}
        >
          <CardHeader
            icon={Activity}
            title="Audits this week"
            subtitle="Daily scan volume in your workspace."
            iconClass="border-[#d9f99d] bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#c4f542]"
          />
          <div className="min-h-0 flex-1">
            {ready ? (
              <AuditActivityChart audits={audits} />
            ) : (
              <div className="h-full min-h-[220px] w-full animate-pulse rounded-[5px] bg-[#f4f5f3] dark:bg-[#141416]" />
            )}
          </div>
        </article>

        {/* 4 — Severity panel */}
        <article className={cn(CARD, "dash-in dash-d4 h-full p-5 sm:p-6")}>
          <CardHeader
            icon={AlertTriangle}
            title="Issues by severity"
            subtitle="Prioritize fixes by impact across recent findings."
            iconClass="border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] dark:border-[rgba(245,158,11,0.3)] dark:bg-[rgba(245,158,11,0.12)] dark:text-[#fcd34d]"
          />
          {ready ? (
            <IssuesSeverityPanel audits={audits} />
          ) : (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-[12px] bg-[#f4f5f3] dark:bg-[#141416]" />
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
