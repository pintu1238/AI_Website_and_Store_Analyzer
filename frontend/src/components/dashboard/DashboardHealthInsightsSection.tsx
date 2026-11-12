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
  urgency: number | null;
  trust: number | null;
  pdp: number | null;
  cart: number | null;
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

  // Template from newest audit that has real group scores — scale older points by overall.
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
        ? d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" })
        : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const overall = score100(audit.overall_score) ?? 0;
    const direct = groupScoresFromAudit(audit);
    const hasDirect =
      direct.urgency != null ||
      direct.trust != null ||
      direct.pdp != null ||
      direct.cart != null;

    if (hasDirect) {
      return { label, overall, ...direct };
    }

    // List payloads often omit category_scores — estimate from latest known mix × this overall.
    if (templateGroups && templateOverall > 0 && overall > 0) {
      const ratio = overall / templateOverall;
      const scale = (v: number | null) =>
        v == null ? null : Math.max(0, Math.min(100, Math.round(v * ratio)));
      return {
        label,
        overall,
        urgency: scale(templateGroups.urgency),
        trust: scale(templateGroups.trust),
        pdp: scale(templateGroups.pdp),
        cart: scale(templateGroups.cart),
      };
    }

    return { label, overall, urgency: null, trust: null, pdp: null, cart: null };
  });
}

/** Draw only through non-null values (never fake zeros). */
function sparseLine(
  vals: (number | null)[],
  xs: number[],
  yFor: (v: number) => number,
): string {
  let d = "";
  let penDown = false;
  for (let i = 0; i < vals.length; i += 1) {
    const v = vals[i];
    if (v == null) {
      penDown = false;
      continue;
    }
    const cmd = penDown ? "L" : "M";
    d += `${cmd} ${xs[i]!.toFixed(1)} ${yFor(v).toFixed(1)} `;
    penDown = true;
  }
  return d.trim();
}

function signal(value: number | null): number | null {
  if (value == null || value <= 0) return null;
  return value;
}

function smoothLine(vals: number[], xs: number[], yFor: (v: number) => number): string {
  const pts = vals.map((v, i) => ({ x: xs[i]!, y: yFor(v) }));
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  let d = `M ${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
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
  const h = 292;
  const pad = { t: 18, r: 16, b: 36, l: 36 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;

  if (points.length === 0) {
    return (
      <div className="flex h-[280px] w-full items-center justify-center rounded-[16px] border border-dashed border-[#e5e7eb] bg-[#f7f8f4] text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#0e0e0e] dark:text-[#a1a1aa]">
        Run completed scans to see your score trend.
      </div>
    );
  }

  const xs = points.map((_, i) =>
    points.length === 1 ? pad.l + innerW / 2 : pad.l + (i / (points.length - 1)) * innerW,
  );
  const yFor = (v: number) => pad.t + innerH - (v / 100) * innerH;
  const scorePath = smoothLine(
    points.map((p) => p.overall),
    xs,
    yFor,
  );
  const areaPath = `${scorePath} L ${xs[xs.length - 1]!.toFixed(1)} ${(pad.t + innerH).toFixed(1)} L ${xs[0]!.toFixed(1)} ${(pad.t + innerH).toFixed(1)} Z`;

  const series = [
    { key: "urgency", color: TREND_COLORS.urgency, values: points.map((p) => signal(p.urgency)) },
    { key: "trust", color: TREND_COLORS.trust, values: points.map((p) => signal(p.trust)) },
    { key: "pdp", color: TREND_COLORS.pdp, values: points.map((p) => signal(p.pdp)) },
    { key: "cart", color: TREND_COLORS.cart, values: points.map((p) => signal(p.cart)) },
  ] as const;

  const rawTicks =
    points.length <= 8
      ? points.map((_, i) => i)
      : Array.from({ length: 6 }, (_, i) => Math.round((i / 5) * (points.length - 1)));
  const xTicks = rawTicks.filter(
    (idx, i) => i === 0 || points[idx]?.label !== points[rawTicks[i - 1]!]?.label,
  );
  const last = points.length - 1;

  return (
    <div className="w-full rounded-[16px] border border-[#eef0ea] bg-[#f7f8f4] px-2 py-3 dark:border-[#242424] dark:bg-[#0e0e0e] sm:px-3">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-[280px] w-full"
        role="img"
        aria-label="Score trend chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={TREND_COLORS.score} stopOpacity="0.34" />
            <stop offset="55%" stopColor={TREND_COLORS.score} stopOpacity="0.08" />
            <stop offset="100%" stopColor={TREND_COLORS.score} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 50, 100].map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={w - pad.r}
                y1={y}
                y2={y}
                stroke="#e6e8e1"
                strokeWidth="1"
                strokeDasharray={tick === 0 ? undefined : "2 7"}
                className="dark:stroke-[#262626]"
              />
              <text
                x={pad.l - 10}
                y={y + 3}
                textAnchor="end"
                className="fill-[#9ca3af] text-[11px] dark:fill-[#71717a]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />

        {series.map((item) => {
          const d = sparseLine(item.values, xs, yFor);
          if (!d) return null;
          return (
            <path
              key={item.key}
              d={d}
              fill="none"
              stroke={item.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        <path
          d={scorePath}
          fill="none"
          stroke={TREND_COLORS.score}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((p, i) => (
          <circle
            key={`score-${p.label}-${i}`}
            cx={xs[i]}
            cy={yFor(p.overall)}
            r={i === last ? 5 : 3.4}
            className="fill-white dark:fill-[#0e0e0e]"
            stroke={TREND_COLORS.score}
            strokeWidth={i === last ? 2.6 : 2}
          />
        ))}

        {series.map((item) => {
          const value = item.values[last];
          if (value == null) return null;
          return (
            <circle
              key={`${item.key}-end`}
              cx={xs[last]}
              cy={yFor(value)}
              r="4"
              className="fill-white dark:fill-[#0e0e0e]"
              stroke={item.color}
              strokeWidth="2.2"
            />
          );
        })}

        {xTicks.map((idx) => (
          <text
            key={`xl-${idx}`}
            x={xs[idx]}
            y={h - 8}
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
  const trendAudits = useMemo(() => {
    // Prefer detail payload (has category_scores) when list shells are empty.
    if (!scoredAudit?.id) return audits;
    return audits.map((audit) =>
      audit.id === scoredAudit.id
        ? {
            ...audit,
            category_scores: {
              ...(audit.category_scores ?? {}),
              ...(scoredAudit.category_scores ?? {}),
            },
            overall_score: scoredAudit.overall_score ?? audit.overall_score,
          }
        : audit,
    );
  }, [audits, scoredAudit]);

  const trendPoints = useMemo(
    () => buildTrend(trendAudits, range),
    [trendAudits, range],
  );

  return (
    <section className="mt-6 dash-in" aria-label="Performance charts">
      <div className="dash-pair-grid dash-pair-grid--health items-start">
        {/* Score overview — reference left card */}
        <article
          className={cn(
            CARD,
            "dash-in dash-d2 flex flex-col overflow-hidden !p-0",
            "bg-[linear-gradient(180deg,#ffffff_0%,#f6f7f2_100%)] dark:border-[#2a2a2a] dark:bg-[#121212] dark:shadow-[0_20px_50px_rgba(0,0,0,0.42)]",
          )}
        >
          <div className="h-px w-full bg-[linear-gradient(90deg,transparent,#c4f542_40%,transparent)]" aria-hidden />
          <div className="flex flex-1 flex-col p-5 sm:p-6">
          <header className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9ca3af] dark:text-[#71717a]">
                Workspace trend
              </p>
              <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-base">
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
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-3.5 text-[12px] font-semibold text-[#374151] shadow-[0_1px_0_rgba(17,17,17,0.04)] transition hover:border-[#c4f542] dark:border-[#333338] dark:bg-[#1a1a1a] dark:text-[#e4e4e7] dark:hover:border-[rgba(196,245,66,0.45)]"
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

          <div className="relative mt-4 w-full">
            {ready ? (
              <ScoreTrendChart points={trendPoints} gradientId={gradientId} />
            ) : (
              <div className="h-[280px] w-full animate-pulse rounded-[16px] bg-[#f4f5f3] dash-shimmer dark:bg-[#0e0e0e]" />
            )}
          </div>
          </div>
        </article>

        {/* Score by category — reference right card */}
        <article className={cn(CARD, "dash-in dash-d3 flex !rounded-[5px] flex-col")}>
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
