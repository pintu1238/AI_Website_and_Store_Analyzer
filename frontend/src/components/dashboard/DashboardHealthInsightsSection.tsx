"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, Gauge } from "lucide-react";

import { fetchAuditById, type Audit } from "@/api/audits";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type RangeKey = "7d" | "30d";

const RANGE_DAYS: Record<RangeKey, number> = { "7d": 7, "30d": 30 };
const RANGE_LABEL: Record<RangeKey, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
};

const SCORE_TREND_Y_TICKS = [0, 20, 40, 50, 60, 70, 80, 90, 100] as const;
const SCORE_TREND_TICK_GAP_PX = 45;
const SCORE_TREND_PAD = { t: 16, r: 12, b: 34, l: 38 } as const;
const SCORE_TREND_INNER_H =
  (SCORE_TREND_Y_TICKS.length - 1) * SCORE_TREND_TICK_GAP_PX;
const SCORE_TREND_CHART_HEIGHT =
  SCORE_TREND_PAD.t + SCORE_TREND_INNER_H + SCORE_TREND_PAD.b;

const GROUP_HEX: Record<string, string> = {
  sale_urgency: "#e11d48",
  stock_pressure: "#f59e0b",
  buy_bar: "#f97316",
  social_proof: "#2563eb",
  brand_trust: "#6366f1",
  product_clarity: "#84cc16",
  product_education: "#65a30d",
  discovery: "#0d9488",
  checkout_ease: "#637a1c",
};

const SCORE_KEYS = [
  "sale_urgency",
  "stock_pressure",
  "buy_bar",
  "social_proof",
  "brand_trust",
  "product_clarity",
  "product_education",
  "discovery",
  "checkout_ease",
] as const;

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  // 0–1 fractions → percent; checklist scores are already 0–100.
  if (n > 0 && n <= 1) return Math.round(n * 100);
  return Math.round(Math.min(100, n));
}

function categoryScoreTotal(audit: Audit): number {
  const raw = audit.category_scores;
  if (!raw || typeof raw !== "object") return 0;
  let sum = 0;
  for (const key of SCORE_KEYS) {
    const scored = score100(raw[key] ?? null);
    if (scored != null) sum += scored;
  }
  return sum;
}

/** Prefer newest audit with real category/overall scores (skip all-zero shells). */
function pickScoredAudit(audits: Audit[], fallback?: Audit): Audit | undefined {
  const pool = audits.length > 0 ? audits : fallback ? [fallback] : [];
  // Newest first (API order) — require > 0 so empty 0/0/0/0 shells are skipped.
  const withPositiveCats = pool.find((item) => categoryScoreTotal(item) > 0);
  if (withPositiveCats) return withPositiveCats;
  const withPositiveOverall = pool.find(
    (item) => (score100(item.overall_score) ?? 0) > 0,
  );
  if (withPositiveOverall) return withPositiveOverall;
  const completed = pool.filter((item) => item.status === "completed");
  return (
    completed.find((item) => item.overall_score != null) ??
    fallback ??
    completed[0] ??
    pool[0]
  );
}

type TrendPoint = {
  label: string;
  overall: number;
  social_proof: number | null;
  checkout_ease: number | null;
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
        ? d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" })
        : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const scores = audit.category_scores ?? {};
    return {
      label,
      overall: score100(audit.overall_score) ?? 0,
      social_proof: score100(scores.social_proof ?? null),
      checkout_ease: score100(scores.checkout_ease ?? null),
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
  const w = 720;
  const h = SCORE_TREND_CHART_HEIGHT;
  const pad = SCORE_TREND_PAD;
  const innerW = w - pad.l - pad.r;
  const innerH = SCORE_TREND_INNER_H;
  const yTickSpan = SCORE_TREND_Y_TICKS.length - 1;
  const yForTickIndex = (index: number) =>
    pad.t + innerH - index * SCORE_TREND_TICK_GAP_PX;
  const yForScore = (value: number) => {
    const min = SCORE_TREND_Y_TICKS[0]!;
    const max = SCORE_TREND_Y_TICKS[SCORE_TREND_Y_TICKS.length - 1]!;
    const v = Math.max(min, Math.min(max, value));
    for (let i = 0; i < yTickSpan; i++) {
      const lo = SCORE_TREND_Y_TICKS[i]!;
      const hi = SCORE_TREND_Y_TICKS[i + 1]!;
      if (v <= hi || i === yTickSpan - 1) {
        const span = hi - lo || 1;
        const frac = (v - lo) / span;
        return yForTickIndex(i) - frac * SCORE_TREND_TICK_GAP_PX;
      }
    }
    return pad.t + innerH;
  };

  if (points.length === 0) {
    return (
      <div
        className="flex w-full items-center justify-center rounded-[12px] border border-dashed border-[#d4d8cc] bg-[#fafaf9] text-sm text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#a1a1aa]"
        style={{ height: SCORE_TREND_CHART_HEIGHT }}
      >
        {toHeadingCase("Run completed scans to see your score trend.")}
      </div>
    );
  }

  const xs = points.map((_, i) =>
    points.length === 1 ? pad.l + innerW / 2 : pad.l + (i / (points.length - 1)) * innerW,
  );
  const line = (vals: number[]) =>
    vals
      .map(
        (v, i) =>
          `${i === 0 ? "M" : "L"} ${xs[i]!.toFixed(1)} ${yForScore(v).toFixed(1)}`,
      )
      .join(" ");

  const areaPath = `${line(points.map((p) => p.overall))} L ${xs[xs.length - 1]} ${pad.t + innerH} L ${xs[0]} ${pad.t + innerH} Z`;
  const showSocial = points.some((p) => p.social_proof != null);
  const showCheckout = points.some((p) => p.checkout_ease != null);

  const xTicks =
    points.length <= 8
      ? points.map((_, i) => i)
      : Array.from({ length: 7 }, (_, i) =>
          Math.round((i / 6) * (points.length - 1)),
        ).filter((v, i, arr) => arr.indexOf(v) === i);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full overflow-visible"
        style={{ height: SCORE_TREND_CHART_HEIGHT }}
        role="img"
        aria-label="Score trend chart"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Vertical grid */}
        {xTicks.map((idx) => {
          const x = xs[idx]!;
          return (
            <line
              key={`vx-${idx}`}
              x1={x}
              x2={x}
              y1={pad.t}
              y2={pad.t + innerH}
              stroke="#eef0ea"
              strokeWidth="1"
              className="dark:stroke-[#27272a]"
            />
          );
        })}

        {SCORE_TREND_Y_TICKS.map((tick, index) => {
          const y = yForTickIndex(index);
          return (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={w - pad.r}
                y1={y}
                y2={y}
                stroke="#e8ebe4"
                strokeWidth="1"
                className="dark:stroke-[#2a2a2a]"
              />
              <text
                x={pad.l - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-[#9ca3af] text-[10px] dark:fill-[#71717a]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} className="dash-in dash-d2" />

        {showSocial ? (
          <path
            d={line(points.map((p) => p.social_proof ?? 0))}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dash-in dash-d3"
          />
        ) : null}

        {showCheckout ? (
          <path
            d={line(points.map((p) => p.checkout_ease ?? 0))}
            fill="none"
            stroke="#637a1c"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="dash-in dash-d3"
          />
        ) : null}

        <path
          d={line(points.map((p) => p.overall))}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="dash-in dash-d4"
        />

        {points.map((p, i) => (
          <g key={`${p.label}-${i}`} className="dash-in" style={{ animationDelay: `${0.08 + i * 0.04}s` }}>
            <circle
              cx={xs[i]}
              cy={yForScore(p.overall)}
              r="4.5"
              fill="#ffffff"
              stroke="#2563eb"
              strokeWidth="2.5"
            />
            {showSocial && p.social_proof != null ? (
              <circle
                cx={xs[i]}
                cy={yForScore(p.social_proof)}
                r="3.5"
                fill="#ffffff"
                stroke="#2563eb"
                strokeWidth="2"
              />
            ) : null}
            {showCheckout && p.checkout_ease != null ? (
              <circle
                cx={xs[i]}
                cy={yForScore(p.checkout_ease)}
                r="3.25"
                fill="#ffffff"
                stroke="#637a1c"
                strokeWidth="2"
              />
            ) : null}
          </g>
        ))}

        {xTicks.map((idx) => (
          <text
            key={`xl-${idx}`}
            x={xs[idx]}
            y={h - 8}
            textAnchor="middle"
            className="fill-[#6b7280] text-[10px] font-medium dark:fill-[#a1a1aa]"
          >
            {points[idx]?.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

type CategoryRow = {
  key: string;
  label: string;
  value: number | null;
  share: number | null;
};

function CategoryDonut({
  rows,
  overall,
}: {
  rows: CategoryRow[];
  overall: number | null;
}) {
  const active = rows.filter(
    (row): row is CategoryRow & { value: number } => row.value != null && row.value > 0,
  );
  const scoreTotal = active.reduce((sum, row) => sum + Math.min(100, row.value), 0);
  const size = 188;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 68;
  const stroke = 22;
  const circumference = 2 * Math.PI * radius;
  const gapDeg = active.length > 1 ? 2.5 : 0;
  const coloredDeg = 360 - gapDeg * Math.max(active.length - 1, 0);
  let rotation = -90;

  return (
    <div className="relative mx-auto h-[188px] w-[188px] shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block" aria-hidden>
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#f0f1ef"
          strokeWidth={stroke}
          className="dark:stroke-[#27272a]"
        />
        {active.length === 0 ? null : (
          active.map((row) => {
            const share = scoreTotal > 0 ? Math.min(100, row.value) / scoreTotal : 0;
            const arcDeg = share * coloredDeg;
            const arcLen = (arcDeg / 360) * circumference;
            const color = GROUP_HEX[row.key] ?? "#c4f542";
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
      <div className="pointer-events-none absolute inset-[28%] flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#171717]">
        <Gauge className="mb-0.5 h-5 w-5 text-[#2563eb] dark:text-[#c4f542]" {...lucideDefaults} />
        <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#111111] dark:text-[#fafafa]">
          {overall != null ? overall : "—"}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-[#9ca3af]">/100</span>
      </div>
    </div>
  );
}

const CARD =
  "dash-card relative overflow-hidden rounded-[14px] border border-[#e8ebe4] bg-white p-5 shadow-[0_10px_28px_rgba(17,17,17,0.05)] sm:p-6 dark:border-[#333338] dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]";

type DashboardHealthInsightsSectionProps = {
  audits: Audit[];
  ready: boolean;
  latestCompleted: Audit | undefined;
};

export function DashboardHealthInsightsSection({
  audits,
  ready,
  latestCompleted,
}: DashboardHealthInsightsSectionProps) {
  const [range, setRange] = useState<RangeKey>("7d");
  const [rangeOpen, setRangeOpen] = useState(false);
  const gradientId = useId().replace(/:/g, "");

  const listedScoredAudit = useMemo(
    () => pickScoredAudit(audits, latestCompleted),
    [audits, latestCompleted],
  );
  const [detailAudit, setDetailAudit] = useState<Audit | null>(null);

  useEffect(() => {
    if (!listedScoredAudit?.id) {
      setDetailAudit(null);
      return;
    }
    // List payload sometimes has overall but empty/zero category_scores — refresh detail.
    if (categoryScoreTotal(listedScoredAudit) > 0) {
      setDetailAudit(null);
      return;
    }
    let alive = true;
    fetchAuditById(listedScoredAudit.id)
      .then((audit) => {
        if (!alive) return;
        setDetailAudit(categoryScoreTotal(audit) > 0 || score100(audit.overall_score) != null ? audit : null);
      })
      .catch(() => {
        if (alive) setDetailAudit(null);
      });
    return () => {
      alive = false;
    };
  }, [listedScoredAudit]);

  const scoredAudit =
    detailAudit && categoryScoreTotal(detailAudit) > 0
      ? detailAudit
      : detailAudit ?? listedScoredAudit;

  const categoryRows = useMemo(() => {
    const raw = scoredAudit?.category_scores ?? {};
    const rows = AUDIT_CATEGORY_PREVIEWS.map((preview) => ({
      key: preview.key,
      label: preview.label,
      value: score100(raw[preview.key] ?? null),
    }));
    const known = rows.filter((row) => row.value != null) as {
      key: string;
      label: string;
      value: number;
    }[];
    const total = known.reduce((sum, row) => sum + row.value, 0);
    return rows.map((row) => ({
      ...row,
      share:
        row.value == null || total <= 0
          ? null
          : Math.round((row.value / total) * 100),
    }));
  }, [scoredAudit]);

  const overallScore = useMemo(() => {
    const fromOverall = score100(scoredAudit?.overall_score ?? null);
    if (fromOverall != null && fromOverall > 0) return fromOverall;
    // Fallback: average of category scores when overall is missing/zero.
    const cats = categoryRows
      .map((row) => row.value)
      .filter((v): v is number => v != null && v > 0);
    if (cats.length === 0) return fromOverall;
    return Math.round(cats.reduce((sum, v) => sum + v, 0) / cats.length);
  }, [scoredAudit, categoryRows]);
  const trendPoints = useMemo(() => buildTrend(audits, range), [audits, range]);

  return (
    <section className="mt-6 dash-in" aria-label="Performance charts">
      <div className="dash-pair-grid">
        {/* Score overview — reference left card */}
        <article className={cn(CARD, "dash-in dash-d2")}>
          <header className="relative flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-base">
              {toHeadingCase("Score overview")}
            </h3>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={rangeOpen}
                onClick={() => setRangeOpen((o) => !o)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-[#fafaf9] px-3 text-[12px] font-semibold text-[#374151] transition hover:border-[#c4f542]/50 hover:bg-white dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#e4e4e7] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f]"
              >
                {toHeadingCase(RANGE_LABEL[range])}
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition", rangeOpen && "rotate-180")}
                  {...lucideDefaults}
                />
              </button>
              {rangeOpen ? (
                <ul
                  role="listbox"
                  className="absolute right-0 z-20 mt-1.5 min-w-[9.5rem] overflow-hidden rounded-lg border border-[#e5e7eb] bg-white py-1 shadow-[0_12px_28px_rgba(17,17,17,0.12)] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
                >
                  {(["7d", "30d"] as const).map((key) => (
                    <li key={key}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={range === key}
                        className={cn(
                          "flex w-full px-3 py-2 text-left text-[12px] font-medium transition",
                          range === key
                            ? "bg-[#eef6c4] text-[#111111] dark:bg-[rgba(196,245,66,0.15)] dark:text-[#c4f542]"
                            : "text-[#374151] hover:bg-[#f4f5f3] dark:text-[#e4e4e7] dark:hover:bg-[#27272a]",
                        )}
                        onClick={() => {
                          setRange(key);
                          setRangeOpen(false);
                        }}
                      >
                        {toHeadingCase(RANGE_LABEL[key])}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </header>

          <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-3 py-1 text-[11px] font-semibold text-[#1d4ed8] dark:bg-[rgba(37,99,235,0.15)] dark:text-[#93c5fd]">
              <span className="h-2 w-2 rounded-full bg-[#2563eb]" aria-hidden />
              {toHeadingCase("Score")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-3 py-1 text-[11px] font-semibold text-[#1d4ed8] dark:bg-[rgba(37,99,235,0.15)] dark:text-[#93c5fd]">
              <span className="h-2 w-2 rounded-full bg-[#2563eb]" aria-hidden />
              {toHeadingCase("Social Proof")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7fee7] px-3 py-1 text-[11px] font-semibold text-[#3f6212] dark:bg-[rgba(99,122,28,0.14)] dark:text-[#bef264]">
              <span className="h-2 w-2 rounded-full bg-[#637a1c]" aria-hidden />
              {toHeadingCase("Checkout Ease")}
            </span>
          </div>

          <div className="relative mt-3 w-full">
            {ready ? (
              <ScoreTrendChart points={trendPoints} gradientId={gradientId} />
            ) : (
              <div
                className="w-full animate-pulse rounded-[12px] bg-[#f4f5f3] dash-shimmer dark:bg-[#141416]"
                style={{ height: SCORE_TREND_CHART_HEIGHT }}
              />
            )}
          </div>
        </article>

        {/* Score by category — reference right card */}
        <article
          className={cn(
            CARD,
            "dash-in dash-d3 flex h-full !rounded-[5px] flex-col",
          )}
        >
          <header className="relative shrink-0">
            <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-base">
              {toHeadingCase("Score by category")}
            </h3>
            <p className="mt-1 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase("Latest completed audit across checklist groups.")}
            </p>
          </header>

          <div className="relative mt-4 flex min-h-0 flex-col gap-3">
            <div className="flex shrink-0 justify-center">
              {ready ? (
                <CategoryDonut rows={categoryRows} overall={overallScore} />
              ) : (
                <div className="h-[188px] w-[188px] animate-pulse rounded-full bg-[#f4f5f3] dark:bg-[#141416]" />
              )}
            </div>

            <ul className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-1.5 sm:grid-cols-2">
              {categoryRows.map((row, index) => (
                <li
                  key={row.key}
                  className={cn(
                    "flex items-center justify-between gap-2 py-1.5",
                    "dash-in",
                    `dash-d${Math.min(index + 1, 6)}`,
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: GROUP_HEX[row.key] ?? "#6b7280" }}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                        {toHeadingCase(row.label)}
                      </p>
                      <p className="text-[11px] tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">
                        {ready && row.value != null ? `${row.value}/100` : "—"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {ready && row.share != null ? `${row.share}%` : "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
