"use client";

import { useId, useMemo, useState } from "react";
import { BarChart3, CheckCircle2, Layers3 } from "lucide-react";

import type { Audit } from "@/api/audits";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { categoryBarTone } from "@/lib/categoryBarTone";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type RangeKey = "7d" | "30d";

const RANGE_DAYS: Record<RangeKey, number> = { "7d": 7, "30d": 30 };

const GROUP_FILL: Record<string, string> = {
  urgency: "#dc2626",
  trust: "#2563eb",
  pdp: "#c4f542",
  cart: "#637a1c",
};

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return n <= 10 ? Math.round(n * 10) : Math.round(n);
}

function overallHealthLabel(score: number | null) {
  if (score == null) return { text: "No score yet", tone: "text-[#6b7280] dark:text-[#a1a1aa]" };
  if (score >= 80) return { text: "Good", tone: "text-[#3f6212] dark:text-[#c4f542]" };
  if (score >= 50) return { text: "Fair", tone: "text-amber-800 dark:text-amber-300" };
  return { text: "Needs work", tone: "text-red-800 dark:text-red-300" };
}

type CategoryRow = { key: string; label: string; value: number };

function CategoryBreakdownDonut({ rows }: { rows: CategoryRow[] }) {
  const active = rows.filter((row) => row.value > 0);
  const scoreTotal = active.reduce((sum, row) => sum + Math.min(100, row.value), 0);
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 70;
  const stroke = 16;
  const circumference = 2 * Math.PI * radius;
  /** Thin separators only — ring is otherwise 100% colored by active scores. */
  const gapDeg = active.length > 1 ? 2 : 0;
  const coloredDeg = 360 - gapDeg * Math.max(active.length - 1, 0);

  let rotation = -90;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block drop-shadow-[0_6px_18px_rgba(17,17,17,0.07)]"
      role="img"
      aria-hidden
    >
      {active.length === 0 ? (
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={stroke}
          opacity={0.85}
        />
      ) : (
        active.map((row) => {
          const share = scoreTotal > 0 ? Math.min(100, row.value) / scoreTotal : 0;
          const arcDeg = share * coloredDeg;
          const arcLen = (arcDeg / 360) * circumference;
          const color = GROUP_FILL[row.key] ?? "#c4f542";
          const node = (
            <circle
              key={row.key}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="butt"
              strokeDasharray={`${arcLen} ${circumference}`}
              transform={`rotate(${rotation} ${cx} ${cy})`}
            />
          );
          rotation += arcDeg + gapDeg;
          return node;
        })
      )}
    </svg>
  );
}

type TrendPoint = {
  label: string;
  overall: number;
  urgency: number | null;
  trust: number | null;
};

function buildTrend(audits: Audit[], range: RangeKey): TrendPoint[] {
  const days = RANGE_DAYS[range];
  const start = Date.now() - days * 86400000;
  const completed = audits
    .filter((a) => a.status === "completed" && a.overall_score != null)
    .filter((a) => new Date(a.finished_at ?? a.created_at).getTime() >= start)
    .sort(
      (a, b) =>
        new Date(a.finished_at ?? a.created_at).getTime() -
        new Date(b.finished_at ?? b.created_at).getTime(),
    );

  if (completed.length === 0) return [];

  return completed.map((audit) => {
    const d = new Date(audit.finished_at ?? audit.created_at);
    const label =
      range === "7d"
        ? d.toLocaleDateString(undefined, { weekday: "short" })
        : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const scores = audit.category_scores ?? {};
    return {
      label,
      overall: score100(audit.overall_score) ?? 0,
      urgency: score100(scores.urgency ?? null),
      trust: score100(scores.trust ?? null),
    };
  });
}

function ScoreTrendChart({
  points,
  gradientId,
}: {
  points: TrendPoint[];
  gradientId: string;
}) {
  const w = 560;
  const h = 220;
  const pad = { t: 14, r: 6, b: 30, l: 28 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;

  if (points.length === 0) {
    return (
      <div className="flex h-[240px] w-[90%] max-w-full items-center justify-center self-center rounded-[10px] border border-dashed border-[#c4f542]/35 bg-[#fafaf9]/80 text-sm text-[#6b7280] dark:border-[rgba(196,245,66,0.25)] dark:bg-[#141416] dark:text-[#a1a1aa]">
        Run more completed scans to see your trend line.
      </div>
    );
  }

  const xs = points.map((_, i) =>
    points.length === 1
      ? pad.l + innerW / 2
      : pad.l + (i / (points.length - 1)) * innerW,
  );
  const yFor = (v: number) => pad.t + innerH - (v / 100) * innerH;

  const line = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? "M" : "L"} ${xs[i]} ${yFor(v)}`).join(" ");

  const areaPath = `${line(points.map((p) => p.overall))} L ${xs[xs.length - 1]} ${pad.t + innerH} L ${xs[0]} ${pad.t + innerH} Z`;

  return (
    <div className="dash-scale mx-auto w-[90%] max-w-full">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-[240px] w-full overflow-visible"
        role="img"
        aria-label="Score trend chart"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#c4f542" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#c4f542" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={w - pad.r}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                className="text-[#e5e7eb] dark:text-[#3f3f46]"
              />
              <text
                x={pad.l - 4}
                y={y + 4}
                textAnchor="end"
                className="fill-[#9ca3af] text-[10px] dark:fill-[#71717a]"
              >
                {tick}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill={`url(#${gradientId})`} className="dash-in dash-d2" />
        {points[0].urgency != null && points.some((p) => p.urgency != null) && (
          <path
            d={line(points.map((p) => p.urgency ?? 0))}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dash-in dash-d3"
          />
        )}
        {points[0].trust != null && points.some((p) => p.trust != null) && (
          <path
            d={line(points.map((p) => p.trust ?? 0))}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.75"
            className="dash-in dash-d3"
          />
        )}
        <path
          d={line(points.map((p) => p.overall))}
          fill="none"
          stroke="#c4f542"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="dash-in dash-d4"
        />
        {points.map((p, i) => (
          <g key={`${p.label}-${i}`} className="dash-in" style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
            <circle cx={xs[i]} cy={yFor(p.overall)} r="4.5" fill="#c4f542" />
            <text
              x={xs[i]}
              y={h - 6}
              textAnchor="middle"
              className="fill-[#6b7280] text-[10px] font-medium dark:fill-[#a1a1aa]"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

type DashboardHealthInsightsSectionProps = {
  audits: Audit[];
  ready: boolean;
  latestCompleted: Audit | undefined;
};

const CARD_SHELL = cn(
  "dash-card group relative overflow-hidden rounded-[10px] border p-5 shadow-[0_16px_40px_rgba(17,17,17,0.06)] sm:p-6",
  "transition-[transform,box-shadow,border-color] duration-300",
  "hover:border-[#c4f542]/45 hover:shadow-[0_22px_48px_rgba(17,17,17,0.08)]",
  "dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
  "dark:hover:border-[rgba(196,245,66,0.32)] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.5)]",
);

export function DashboardHealthInsightsSection({
  audits,
  ready,
  latestCompleted,
}: DashboardHealthInsightsSectionProps) {
  const [range, setRange] = useState<RangeKey>("7d");
  const gradientId = useId().replace(/:/g, "");

  const categoryRows = useMemo(() => {
    const raw = latestCompleted?.category_scores ?? {};
    return AUDIT_CATEGORY_PREVIEWS.map((preview) => ({
      key: preview.key,
      label: preview.label,
      value: score100(raw[preview.key] ?? null) ?? 0,
    }));
  }, [latestCompleted]);

  const overallScore = score100(latestCompleted?.overall_score ?? null);
  const health = overallHealthLabel(overallScore);
  const trendPoints = useMemo(() => buildTrend(audits, range), [audits, range]);

  return (
    <section className="mt-6 dash-in">
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <article
          className={cn(
            CARD_SHELL,
            "dash-in dash-d2 border-[#c4f542]/28 bg-gradient-to-br from-[#eef6c4] via-[#f8faf3] to-white",
            "dark:border-[rgba(196,245,66,0.22)] dark:bg-[#18181b] dark:bg-none",
          )}
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#c4f542]/25 blur-3xl transition-opacity duration-500 group-hover:opacity-90 dark:hidden"
            aria-hidden
          />
          <header className="relative flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#c4f542]/35 bg-[#637a1c] text-[#eef6c4] shadow-[0_6px_16px_rgba(99,122,28,0.25)] transition group-hover:scale-105 dark:border-[rgba(196,245,66,0.3)] dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:shadow-none">
              <Layers3 className="h-[18px] w-[18px]" {...lucideDefaults} />
            </span>
            <h3 className="text-base font-semibold text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Website health breakdown")}
            </h3>
          </header>

          <div className="relative mt-5 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="flex justify-center sm:justify-start">
              <div className="dash-scale relative h-[168px] w-[168px] shrink-0 transition-transform duration-500 group-hover:scale-[1.02]">
                {ready ? (
                  <CategoryBreakdownDonut rows={categoryRows} />
                ) : (
                  <div className="h-full w-full animate-pulse rounded-full bg-[#e5e7eb] dark:bg-[#27272a]" />
                )}
                <div className="pointer-events-none absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-[#f8faf3]/90 dark:bg-[#18181b]/92">
                  <span className="text-4xl font-semibold tabular-nums tracking-tight text-[#111111] dark:text-[#fafafa]">
                    {ready && overallScore != null ? overallScore : "—"}
                  </span>
                  <span className="text-xs font-medium text-[#6b7280] dark:text-[#a1a1aa]">/100</span>
                </div>
              </div>
            </div>

            <ul className="space-y-2 rounded-[10px] border border-[#c4f542]/20 bg-white/90 p-3.5 shadow-sm backdrop-blur-sm dark:border-[#333338] dark:bg-[#141416] dark:shadow-none">
              {categoryRows.map((row, index) => (
                <li
                  key={row.key}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 transition-colors duration-200",
                    "hover:bg-[#eef6c4]/60 dark:hover:bg-[#1c1c1f]",
                    "dash-in",
                    `dash-d${Math.min(index + 1, 6)}`,
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-[#111111] dark:text-[#f4f4f5]">
                    <span
                      className={cn("h-2.5 w-2.5 shrink-0 rounded-full", categoryBarTone(row.key))}
                      aria-hidden
                    />
                    {toHeadingCase(row.label)}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {ready && latestCompleted ? `${row.value}%` : "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-5 flex items-center gap-2 rounded-[10px] border border-[#c4f542]/30 bg-white/75 px-3 py-2.5 backdrop-blur-sm transition group-hover:bg-white/90 dark:border-[#333338] dark:bg-[#141416] dark:group-hover:bg-[#1c1c1f]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#637a1c] dark:text-[#c4f542]" {...lucideDefaults} />
            <p className="text-sm text-[#111111] dark:text-[#e4e4e7]">
              {toHeadingCase("Overall health")}:{" "}
              <span className={cn("font-semibold", health.tone)}>{health.text}</span>
            </p>
          </div>
        </article>

        <article
          className={cn(
            CARD_SHELL,
            "dash-in dash-d3 border-[#e5e7eb] bg-gradient-to-b from-white to-[#f8faf3]",
            "dark:border-[#333338] dark:bg-[#18181b] dark:bg-none",
          )}
        >
          <div
            className="pointer-events-none absolute -left-12 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-[#c4f542]/15 blur-3xl dark:hidden"
            aria-hidden
          />
          <header className="relative flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#c4f542]/30 bg-[#eef6c4] text-[#3f6212] transition group-hover:scale-105 dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#c4f542]">
                <BarChart3 className="h-[18px] w-[18px]" {...lucideDefaults} />
              </span>
              <h3 className="text-base font-semibold text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("Website performance overview")}
              </h3>
            </div>
            <div
              className="inline-flex rounded-full border border-[#e5e7eb] bg-[#f4f5f3]/90 p-0.5 shadow-sm dark:border-[#333338] dark:bg-[#141416] dark:shadow-none"
              role="tablist"
              aria-label="Trend range"
            >
              {(["7d", "30d"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={range === key}
                  onClick={() => setRange(key)}
                  className={cn(
                    "min-w-[2.65rem] rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-all duration-200",
                    range === key
                      ? "bg-[#111111] text-[#c4f542] shadow-md scale-[1.02] dark:bg-[#c4f542] dark:text-[#0a0a0a]"
                      : "text-[#6b7280] hover:bg-white hover:text-[#111111] hover:shadow-sm dark:text-[#a1a1aa] dark:hover:bg-[#1c1c1f] dark:hover:text-[#fafafa]",
                  )}
                >
                  {key}
                </button>
              ))}
            </div>
          </header>

          <div className="relative mt-4 flex flex-wrap items-center gap-4 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#c4f542]" /> Score
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#f59e0b]" /> Urgency
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563eb]" /> Trust
            </span>
          </div>

          <div className="relative mt-2 flex min-h-[240px] w-full items-center justify-center">
            {ready ? (
              <ScoreTrendChart points={trendPoints} gradientId={gradientId} />
            ) : (
              <div className="mx-auto h-[240px] w-[90%] max-w-full animate-pulse rounded-[10px] bg-[#f4f5f3] dash-shimmer dark:bg-[#141416]" />
            )}
          </div>
        </article>
      </div>
    </section>
  );
}