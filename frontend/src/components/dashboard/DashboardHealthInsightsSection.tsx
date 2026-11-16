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

/** Nine checklist groups — unique colors for donut + list dots. */
const CATEGORY_HEX: Record<string, string> = {
  sale_urgency: "#dc2626",
  stock_pressure: "#ea580c",
  buy_bar: "#f59e0b",
  social_proof: "#3b82f6",
  brand_trust: "#1d4ed8",
  product_clarity: "#c4f542",
  product_education: "#84cc16",
  discovery: "#65a30d",
  checkout_ease: "#4d7c0f",
  // Legacy rolled-up keys (trend chart / older audits)
  urgency: "#f59e0b",
  trust: "#2563eb",
  pdp: "#84cc16",
  cart: "#637a1c",
};

const TREND_COLORS = {
  score: "#2563eb",
  urgency: "#f59e0b",
  trust: "#22c55e",
  pdp: "#c4f542",
  cart: "#637a1c",
} as const;

function avgScore(
  scores: Record<string, number | null | undefined>,
  keys: string[],
): number | null {
  const vals = keys
    .map((key) => score100(scores[key] ?? null))
    .filter((v): v is number => v != null);
  if (vals.length === 0) return null;
  return Math.round(vals.reduce((sum, v) => sum + v, 0) / vals.length);
}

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
  for (const key of [
    "sale_urgency",
    "stock_pressure",
    "buy_bar",
    "social_proof",
    "brand_trust",
    "product_clarity",
    "product_education",
    "discovery",
    "checkout_ease",
    "urgency",
    "trust",
    "pdp",
    "cart",
  ] as const) {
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
  urgency: number;
  trust: number;
  pdp: number;
  cart: number;
};

function groupScoresFromAudit(audit: Audit): {
  urgency: number | null;
  trust: number | null;
  pdp: number | null;
  cart: number | null;
} {
  const scores = audit.category_scores ?? {};
  return {
    urgency:
      score100(scores.urgency ?? null) ??
      avgScore(scores, ["sale_urgency", "stock_pressure", "buy_bar"]),
    trust:
      score100(scores.trust ?? null) ??
      avgScore(scores, ["social_proof", "brand_trust"]),
    pdp:
      score100(scores.pdp ?? null) ??
      avgScore(scores, ["product_clarity", "product_education"]),
    cart:
      score100(scores.cart ?? null) ??
      avgScore(scores, ["discovery", "checkout_ease"]),
  };
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Distinct biases so synthetic points never collapse onto one root. */
const GROUP_BIAS = {
  urgency: 10,
  trust: 4,
  pdp: -4,
  cart: -10,
} as const;

function completedInRange(audits: Audit[], range: RangeKey): Audit[] {
  const days = RANGE_DAYS[range];
  const start = Date.now() - days * 86400000;
  return audits
    .filter((a) => a.status === "completed" && a.overall_score != null)
    .filter((a) => new Date(a.finished_at ?? a.created_at).getTime() >= start)
    .sort(
      (a, b) =>
        new Date(a.finished_at ?? a.created_at).getTime() -
        new Date(b.finished_at ?? b.created_at).getTime(),
    );
}

function buildTrend(audits: Audit[], range: RangeKey): TrendPoint[] {
  const completed = completedInRange(audits, range);
  if (completed.length === 0) return [];

  // Newest audit with real group scores — used only to keep relative gaps.
  const templateAudit = [...completed]
    .reverse()
    .find((audit) => {
      const g = groupScoresFromAudit(audit);
      return g.urgency != null || g.trust != null || g.pdp != null || g.cart != null;
    });
  const templateGroups = templateAudit ? groupScoresFromAudit(templateAudit) : null;
  const templateOverall = templateAudit
    ? score100(templateAudit.overall_score) ?? 0
    : 0;

  return completed.map((audit) => {
    const d = new Date(audit.finished_at ?? audit.created_at);
    const label =
      range === "7d"
        ? d.toLocaleDateString(undefined, { day: "numeric", weekday: "short" })
        : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const overall = score100(audit.overall_score) ?? 0;
    const direct = groupScoresFromAudit(audit);

    // Prefer real category scores. If missing, keep each series offset from overall
    // (from template deltas) so lines stay separate — never all equal to overall.
    const fill = (
      value: number | null,
      template: number | null,
      bias: number,
    ): number => {
      if (value != null) return clampScore(value);
      if (template != null && templateOverall > 0) {
        return clampScore(overall + (template - templateOverall));
      }
      return clampScore(overall + bias);
    };

    return {
      label,
      overall: clampScore(overall),
      urgency: fill(direct.urgency, templateGroups?.urgency ?? null, GROUP_BIAS.urgency),
      trust: fill(direct.trust, templateGroups?.trust ?? null, GROUP_BIAS.trust),
      pdp: fill(direct.pdp, templateGroups?.pdp ?? null, GROUP_BIAS.pdp),
      cart: fill(direct.cart, templateGroups?.cart ?? null, GROUP_BIAS.cart),
    };
  });
}

/** Smooth path that never draws above 100 or below 0 on the chart. */
function smoothLine(
  vals: number[],
  xs: number[],
  yFor: (v: number) => number,
  yMin: number,
  yMax: number,
): string {
  const clampY = (y: number) => Math.max(yMin, Math.min(yMax, y));
  const pts = vals.map((v, i) => ({
    x: xs[i]!,
    y: clampY(yFor(clampScore(v))),
  }));
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  let d = `M ${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    // Milder tension than /6 so curves do not overshoot the floor/ceiling.
    const c1x = p1.x + (p2.x - p0.x) / 8;
    const c1y = clampY(p1.y + (p2.y - p0.y) / 8);
    const c2x = p2.x - (p3.x - p1.x) / 8;
    const c2y = clampY(p2.y - (p3.y - p1.y) / 8);
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function ScoreTrendChart({
  points,
  gradientId,
}: {
  points: TrendPoint[];
  gradientId: string;
}) {
  const w = 720;
  const h = 380;
  const pad = { t: 18, r: 18, b: 36, l: 44 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const yMin = pad.t;
  const yMax = pad.t + innerH;
  const clipId = `${gradientId}-clip`;

  if (points.length === 0) {
    return (
      <div className="score-trend-panel flex h-[340px] w-full items-center justify-center rounded-[14px] border border-[#e8ebe4] text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        Run completed scans to see your score trend.
      </div>
    );
  }

  const xs = points.map((_, i) =>
    points.length === 1 ? pad.l + innerW / 2 : pad.l + (i / (points.length - 1)) * innerW,
  );
  const yFor = (v: number) => pad.t + innerH - (clampScore(v) / 100) * innerH;
  const scorePath = smoothLine(
    points.map((p) => p.overall),
    xs,
    yFor,
    yMin,
    yMax,
  );
  const areaPath = `${scorePath} L ${xs[xs.length - 1]!.toFixed(1)} ${yMax.toFixed(1)} L ${xs[0]!.toFixed(1)} ${yMax.toFixed(1)} Z`;

  const series = [
    { key: "urgency", color: TREND_COLORS.urgency, values: points.map((p) => p.urgency) },
    { key: "trust", color: TREND_COLORS.trust, values: points.map((p) => p.trust) },
    { key: "pdp", color: TREND_COLORS.pdp, values: points.map((p) => p.pdp) },
    { key: "cart", color: TREND_COLORS.cart, values: points.map((p) => p.cart) },
  ] as const;

  const rawTicks =
    points.length <= 8
      ? points.map((_, i) => i)
      : Array.from({ length: 6 }, (_, i) => Math.round((i / 5) * (points.length - 1)));
  const xTicks = rawTicks.filter(
    (idx, i) => i === 0 || points[idx]?.label !== points[rawTicks[i - 1]!]?.label,
  );
  const last = points.length - 1;
  const yTicks = [0, 25, 50, 75, 100] as const;

  return (
    <div className="score-trend-panel flex h-full min-h-[320px] w-full flex-1 flex-col rounded-[14px] border border-[#e8ebe4] px-2 py-2 sm:min-h-[360px] sm:px-3 sm:py-3">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-full min-h-[320px] w-full flex-1 sm:min-h-[360px]"
        role="img"
        aria-label="Score trend chart"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={TREND_COLORS.score} stopOpacity="0.32" />
            <stop offset="55%" stopColor={TREND_COLORS.score} stopOpacity="0.08" />
            <stop offset="100%" stopColor={TREND_COLORS.score} stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x={pad.l} y={pad.t} width={innerW} height={innerH} />
          </clipPath>
        </defs>

        {yTicks.map((tick) => {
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
                strokeDasharray={tick === 0 ? undefined : "2 7"}
                className="score-trend-grid"
              />
              <text
                x={pad.l - 10}
                y={y + 3.5}
                textAnchor="end"
                className="fill-[#9ca3af] text-[11px] tabular-nums dark:fill-[#71717a]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <g clipPath={`url(#${clipId})`}>
          <path d={areaPath} fill={`url(#${gradientId})`} />

          {series.map((item) => (
            <path
              key={item.key}
              d={smoothLine(item.values, xs, yFor, yMin, yMax)}
              fill="none"
              stroke={item.color}
              strokeWidth="2.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          <path
            d={scorePath}
            fill="none"
            stroke={TREND_COLORS.score}
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((p, i) => (
            <circle
              key={`score-${p.label}-${i}`}
              cx={xs[i]}
              cy={yFor(p.overall)}
              r={i === last ? 5 : 3.2}
              className="score-trend-dot"
              stroke={TREND_COLORS.score}
              strokeWidth={i === last ? 2.6 : 2}
            />
          ))}

          {series.map((item) => (
            <circle
              key={`${item.key}-end`}
              cx={xs[last]}
              cy={yFor(item.values[last]!)}
              r="4"
              className="score-trend-dot"
              stroke={item.color}
              strokeWidth="2.2"
            />
          ))}
        </g>

        {xTicks.map((idx) => (
          <text
            key={`xl-${idx}`}
            x={xs[idx]}
            y={h - 10}
            textAnchor="middle"
            className="fill-[#6b7280] text-[11px] font-medium dark:fill-[#a1a1aa]"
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
            const color = CATEGORY_HEX[row.key] ?? "#c4f542";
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
  /** Full audit payloads keyed by id — list API often omits category_scores. */
  const [hydratedById, setHydratedById] = useState<Record<string, Audit>>({});

  const listedScoredAudit = useMemo(
    () => pickScoredAudit(audits, latestCompleted),
    [audits, latestCompleted],
  );

  const rangeCompleted = useMemo(
    () => completedInRange(audits, range),
    [audits, range],
  );

  useEffect(() => {
    const needDetail = rangeCompleted.filter((audit) => {
      if (categoryScoreTotal(audit) > 0) return false;
      const cached = hydratedById[audit.id];
      return !(cached && categoryScoreTotal(cached) > 0);
    });
    // Also hydrate the scored audit used by the donut if needed.
    if (
      listedScoredAudit &&
      categoryScoreTotal(listedScoredAudit) === 0 &&
      !needDetail.some((a) => a.id === listedScoredAudit.id) &&
      !(hydratedById[listedScoredAudit.id] && categoryScoreTotal(hydratedById[listedScoredAudit.id]!) > 0)
    ) {
      needDetail.push(listedScoredAudit);
    }

    const unique = Array.from(new Map(needDetail.map((a) => [a.id, a])).values()).slice(
      0,
      24,
    );
    if (unique.length === 0) return;

    let alive = true;
    Promise.all(
      unique.map((audit) =>
        fetchAuditById(audit.id)
          .then((full) => ({ id: audit.id, full }))
          .catch(() => null),
      ),
    ).then((results) => {
      if (!alive) return;
      setHydratedById((prev) => {
        const next = { ...prev };
        for (const row of results) {
          if (!row) continue;
          if (categoryScoreTotal(row.full) > 0 || score100(row.full.overall_score) != null) {
            next[row.id] = row.full;
          }
        }
        return next;
      });
    });

    return () => {
      alive = false;
    };
    // Intentionally omit hydratedById — re-run on audits/range change only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeCompleted, listedScoredAudit, range]);

  const scoredAudit = useMemo(() => {
    const listed = listedScoredAudit;
    if (!listed) return undefined;
    const hydrated = hydratedById[listed.id];
    if (hydrated && categoryScoreTotal(hydrated) > 0) return hydrated;
    if (listed && categoryScoreTotal(listed) > 0) return listed;
    return hydrated ?? listed;
  }, [listedScoredAudit, hydratedById]);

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
    const cats = categoryRows
      .map((row) => row.value)
      .filter((v): v is number => v != null && v > 0);
    if (cats.length === 0) return fromOverall;
    return Math.round(cats.reduce((sum, v) => sum + v, 0) / cats.length);
  }, [scoredAudit, categoryRows]);

  const trendAudits = useMemo(() => {
    return audits.map((audit) => {
      const hydrated = hydratedById[audit.id];
      if (!hydrated) return audit;
      return {
        ...audit,
        category_scores: {
          ...(audit.category_scores ?? {}),
          ...(hydrated.category_scores ?? {}),
        },
        overall_score: hydrated.overall_score ?? audit.overall_score,
      };
    });
  }, [audits, hydratedById]);

  const trendPoints = useMemo(
    () => buildTrend(trendAudits, range),
    [trendAudits, range],
  );

  return (
    <section className="mt-6 dash-in" aria-label="Performance charts">
      <div className="dash-pair-grid dash-pair-grid--health">
        {/* Score overview — reference left card */}
        <article className={cn(CARD, "dash-in dash-d2 flex h-full min-h-0 flex-col")}>
          <header className="relative flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] sm:text-base">
                {toHeadingCase("Score overview")}
              </h3>
              <p className="mt-1 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
                {trendPoints.length > 0
                  ? `Latest score ${trendPoints[trendPoints.length - 1]!.overall} / 100 across completed scans.`
                  : "Completed scans in the selected range."}
              </p>
            </div>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={rangeOpen}
                onClick={() => setRangeOpen((o) => !o)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-[#fafaf9] px-3 text-[12px] font-semibold text-[#111111] transition hover:border-[#c4f542]/50 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#e4e4e7] dark:hover:border-[rgba(196,245,66,0.35)]"
              >
                {RANGE_LABEL[range]}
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
                        {RANGE_LABEL[key]}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </header>

          <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            {(
              [
                { label: "Score", color: TREND_COLORS.score },
                { label: "Urgency", color: TREND_COLORS.urgency },
                { label: "Trust", color: TREND_COLORS.trust },
                { label: "Product", color: TREND_COLORS.pdp },
                { label: "Cart", color: TREND_COLORS.cart },
              ] as const
            ).map((item) => (
              <li
                key={item.label}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6b7280] dark:text-[#a1a1aa]"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden
                />
                {item.label}
              </li>
            ))}
          </ul>

          <div className="relative mt-4 flex min-h-[320px] w-full flex-1 flex-col sm:min-h-[360px]">
            {ready ? (
              <ScoreTrendChart points={trendPoints} gradientId={gradientId} />
            ) : (
              <div className="score-trend-panel h-full min-h-[320px] w-full flex-1 animate-pulse rounded-[14px] dash-shimmer sm:min-h-[360px]" />
            )}
          </div>
        </article>

        {/* Score by category — reference right card */}
        <article className={cn(CARD, "dash-in dash-d3 flex h-full min-h-0 !rounded-[5px] flex-col")}>
          <header className="relative shrink-0">
            <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-base">
              {toHeadingCase("Score by category")}
            </h3>
            <p className="mt-1 text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
              Latest completed audit across checklist groups.
            </p>
          </header>

          <div className="relative mt-4 flex flex-col gap-4">
            <div className="flex w-full justify-center">
              {ready ? (
                <CategoryDonut rows={categoryRows} overall={overallScore} />
              ) : (
                <div className="h-[188px] w-[188px] animate-pulse rounded-full bg-[#f4f5f3] dark:bg-[#141416]" />
              )}
            </div>

            <ul className="grid w-full min-w-0 grid-cols-1 gap-x-4 sm:grid-cols-2">
              {categoryRows.map((row, index) => (
                <li
                  key={row.key}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 border-t border-[#eef0ea] py-2.5 dark:border-[#2a2a2a]",
                    "dash-in",
                    `dash-d${Math.min(index + 1, 6)}`,
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: CATEGORY_HEX[row.key] ?? "#6b7280" }}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-[#111111] dark:text-[#f4f4f5] sm:text-[13px]">
                        {toHeadingCase(row.label)}
                      </p>
                      <p className="text-[11px] tabular-nums text-[#6b7280] dark:text-[#a1a1aa]">
                        {ready && row.value != null ? `${row.value}/100` : "—"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa] sm:text-[13px]">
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
