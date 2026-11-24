"use client";

import { useMemo } from "react";
import { Activity, AlertTriangle, PieChart as PieIcon } from "lucide-react";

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
  "group/dash-analytics-card relative flex flex-col overflow-hidden rounded-[16px]",
  "border border-[#e8ebe4] bg-white",
  "shadow-[0_1px_0_rgba(17,17,17,0.04),0_12px_32px_rgba(17,17,17,0.06)]",
  "transition-[transform,box-shadow,border-color,background-color] duration-300",
  "hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:bg-[#fcfef8] hover:shadow-[0_16px_40px_rgba(17,17,17,0.09)]",
  "dark:border-[#333338] dark:bg-[#171717]",
  "dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
  "dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)]",
);

const MINI_STAT =
  "group/mini-stat min-w-0 rounded-[5px] border border-[#eef0ea] bg-[#fafaf9] px-2 py-2 transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-[#c4f542]/40 hover:bg-[#eef6c4]/55 hover:shadow-[0_4px_14px_rgba(196,245,66,0.12)] sm:px-3 sm:py-2.5 dark:border-[#2a2a2a] dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.3)] dark:hover:bg-[#1f2218] dark:hover:shadow-[0_4px_16px_rgba(196,245,66,0.08)]";

const LIST_ROW =
  "group/row flex items-center justify-between gap-3 rounded-lg px-2 -mx-2 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#f4f5f3] hover:shadow-[0_4px_14px_rgba(17,17,17,0.06)] dark:hover:bg-[#1f1f22] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.32)]";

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
        {toHeadingCase("No scored audits yet.")}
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
    <div className="relative mx-auto h-[168px] w-[168px] shrink-0 transition-[transform,filter] duration-300 group-hover/dash-analytics-card:scale-[1.04] group-hover/dash-analytics-card:drop-shadow-[0_8px_22px_rgba(196,245,66,0.1)]">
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
      <div className="pointer-events-none absolute inset-[30%] flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#171717]">
        <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#111111] dark:text-[#fafafa]">
          {total}
        </span>
        <span className="text-[10px] font-semibold text-[#9ca3af]">
          {toHeadingCase("Audits")}
        </span>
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
    <div className="flex w-full flex-col">
      <div className="mb-3 grid shrink-0 grid-cols-3 gap-1.5 sm:mb-4 sm:gap-2">
        <div className={MINI_STAT}>
          <p className="truncate text-[9px] font-semibold text-[#6b7280] sm:text-[10px] dark:text-[#a1a1aa]">
            {toHeadingCase("Total")}
          </p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#111111] transition-colors duration-200 group-hover/mini-stat:text-[#3f6212] sm:text-base dark:text-[#fafafa] dark:group-hover/mini-stat:text-[#c4f542]">
            {total}
          </p>
        </div>
        <div className={MINI_STAT}>
          <p className="truncate text-[9px] font-semibold text-[#6b7280] sm:text-[10px] dark:text-[#a1a1aa]">
            {toHeadingCase("Peak")}
          </p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#111111] sm:text-base dark:text-[#fafafa]">
            {max}
          </p>
        </div>
        <div className={MINI_STAT}>
          <p className="truncate text-[9px] font-semibold text-[#6b7280] sm:text-[10px] dark:text-[#a1a1aa]">
            {toHeadingCase("Daily avg")}
          </p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#111111] sm:text-base dark:text-[#fafafa]">
            {avg}
          </p>
        </div>
      </div>

      <div className="rounded-[5px] border border-[#eef0ea] bg-[#fafaf9] px-2 py-2.5 transition-[border-color,background-color,box-shadow] duration-300 group-hover/dash-analytics-card:border-[#c4f542]/25 group-hover/dash-analytics-card:bg-[#f8faf5] dark:border-[#2a2a2a] dark:bg-[#141416] dark:group-hover/dash-analytics-card:border-[rgba(196,245,66,0.22)] dark:group-hover/dash-analytics-card:bg-[#161618] sm:px-4 sm:py-3.5">
        <div className="flex items-end gap-1 sm:gap-2">
          {days.map((day, index) => {
            const pct = day.count === 0 ? 0 : Math.max(14, (day.count / max) * 100);
            const isPeak = day.count === max && day.count > 0;
            return (
              <div
                key={day.key}
                className={cn(
                  "group/bar-col flex min-w-0 flex-1 cursor-default flex-col items-center gap-1 rounded-md px-0.5 py-1 transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#eef6c4]/40 dark:hover:bg-[#1f2218]/80",
                  "dash-in",
                  `dash-d${Math.min(index + 1, 6)}`,
                )}
              >
                <span
                  className={cn(
                    "shrink-0 text-[10px] font-semibold tabular-nums transition-colors duration-200 group-hover/bar-col:text-[#111111] sm:text-[11px] dark:group-hover/bar-col:text-[#e8ff9a]",
                    isPeak ? "text-[#111111] dark:text-[#c4f542]" : "text-[#6b7280] dark:text-[#a1a1aa]",
                  )}
                >
                  {day.count}
                </span>
                <div className="relative flex h-[100px] w-full items-end justify-center sm:h-[120px]">
                  <div className="absolute inset-x-[10%] bottom-0 top-0 rounded-[5px] bg-[#eef0ea] dark:bg-[#27272a] sm:inset-x-[14%]" />
                  <div
                    className={cn(
                      "relative z-[1] w-[80%] rounded-[5px] transition-[height,transform,box-shadow] duration-300 group-hover/bar-col:scale-[1.04] sm:w-[68%]",
                      isPeak
                        ? "bg-[#c4f542] shadow-[0_8px_18px_rgba(196,245,66,0.35)] group-hover/bar-col:shadow-[0_10px_22px_rgba(196,245,66,0.45)]"
                        : day.count === 0
                          ? "bg-[#d4d4d8] group-hover/bar-col:bg-[#a1a1aa] dark:bg-[#3f3f46] dark:group-hover/bar-col:bg-[#52525b]"
                          : "bg-[#111111] group-hover/bar-col:bg-[#3f6212] group-hover/bar-col:shadow-[0_6px_16px_rgba(17,17,17,0.2)] dark:bg-[#e4e4e7] dark:group-hover/bar-col:bg-[#c4f542] dark:group-hover/bar-col:shadow-[0_6px_18px_rgba(196,245,66,0.25)]",
                    )}
                    style={{ height: day.count === 0 ? "8%" : `${pct}%` }}
                    title={`${day.label}: ${day.count}`}
                  />
                </div>
                <span
                  className={cn(
                    "shrink-0 text-[9px] font-semibold sm:text-[10px]",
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
        <p className="text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
          {toHeadingCase("From recent audit previews")}
        </p>
        <p className="text-[12px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
          {total} {toHeadingCase("total")}
        </p>
      </div>
      <ul className="flex flex-col gap-2.5">
        {rows.map((row, index) => {
          const pct = total > 0 ? Math.round((row.value / total) * 100) : 0;
          return (
            <li
              key={row.key}
              className={cn(
                "group/issue-row rounded-[12px] border border-[#eef0ea] bg-[#fafaf9] px-3.5 py-3 transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-[#c4f542]/35 hover:bg-[#fcfef6] hover:shadow-[0_8px_22px_rgba(17,17,17,0.08)] dark:border-[#2a2a2a] dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_10px_26px_rgba(0,0,0,0.38)]",
                "dash-in",
                `dash-d${index + 1}`,
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-white shadow-sm transition-transform duration-200 group-hover/issue-row:scale-110"
                    style={{ backgroundColor: row.color }}
                  >
                    {row.value}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                      {toHeadingCase(row.label)}
                    </p>
                    <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                      {pct}% of {toHeadingCase("findings")}
                    </p>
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
    <header className="relative mb-3 flex items-start gap-2.5 sm:mb-4 sm:gap-3">
      <span
        className={cn(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border transition-[transform,box-shadow,border-color] duration-300 group-hover/dash-analytics-card:scale-110 group-hover/dash-analytics-card:shadow-[0_6px_16px_rgba(196,245,66,0.15)] sm:h-10 sm:w-10",
          iconClass,
        )}
      >
        <Icon className="h-[16px] w-[16px] sm:h-[18px] sm:w-[18px]" {...lucideDefaults} />
      </span>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-[14px] font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/dash-analytics-card:text-[#0f172a] sm:text-[15px] dark:text-[#fafafa] dark:group-hover/dash-analytics-card:text-[#e8ff9a]">
          {toHeadingCase(title)}
        </h3>
        {subtitle ? (
          <p className="mt-0.5 text-[11px] leading-4 text-[#6b7280] transition-colors duration-300 group-hover/dash-analytics-card:text-[#52525b] sm:text-[12px] sm:leading-5 dark:text-[#a1a1aa] dark:group-hover/dash-analytics-card:text-[#d4d4d8]">
            {toHeadingCase(subtitle)}
          </p>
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

  return (
    <section className="mt-5 dash-in" aria-label="Analytics charts">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
            {toHeadingCase("Analytics")}
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#111111] transition-colors duration-300 hover:text-[#3f6212] dark:text-[#fafafa] dark:hover:text-[#d9f99d]">
            {toHeadingCase("Workspace performance signals")}
          </h2>
        </div>
      </div>

      <div className="dash-pair-grid dash-pair-grid--equal">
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
          <div className="dash-mix-inner relative grid items-center gap-5 sm:grid-cols-[auto_1fr]">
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
                    className={cn(LIST_ROW, "py-3 first:pt-0 last:pb-0")}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-black/0 transition-transform duration-200 group-hover/row:scale-125"
                        style={{ backgroundColor: band.color, boxShadow: `0 0 0 4px ${band.color}22` }}
                        aria-hidden
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#111111] transition-colors duration-200 group-hover/row:text-[#0f766e] dark:text-[#f4f4f5] dark:group-hover/row:text-[#5eead4]">
                          {toHeadingCase(band.label)}
                        </p>
                        <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                          {toHeadingCase(band.hint)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-semibold tabular-nums text-[#111111] transition-colors duration-200 group-hover/row:text-[#111111] dark:text-[#fafafa] dark:group-hover/row:text-[#c4f542]">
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

        {/* 2 — Full-width activity bars */}
        <article
          className={cn(
            CARD,
            "dash-in dash-d3 flex !rounded-[5px] flex-col p-4 sm:p-6",
          )}
        >
          <CardHeader
            icon={Activity}
            title="Audits this week"
            subtitle="Daily scan volume in your workspace."
            iconClass="border-[#d9f99d] bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#c4f542]"
          />
          <div>
            {ready ? (
              <AuditActivityChart audits={audits} />
            ) : (
              <div className="h-[168px] w-full animate-pulse rounded-[5px] bg-[#f4f5f3] dark:bg-[#141416] sm:h-[196px]" />
            )}
          </div>
        </article>

        {/* 4 — Severity panel */}
        <article className={cn(CARD, "dash-span-2 dash-in dash-d4 h-full p-5 sm:p-6")}>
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
