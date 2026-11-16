"use client";

import { useMemo, useState } from "react";
import {
  FileSearch,
  GitBranch,
  Layers3,
  ListChecks,
} from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import {
  CHECKLIST_GROUPS,
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const GROUP_HEX: Record<ChecklistGroup, string> = {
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

const PAGE_TYPES = [
  { key: "home", label: "Home", share: 40, color: "#2563eb" },
  { key: "product", label: "Product", share: 35, color: "#c4f542" },
  { key: "cart", label: "Cart", share: 25, color: "#f59e0b" },
] as const;

const PIPELINE = [
  { key: "url", label: "Submit URL", detail: "Public storefront", pct: 100, color: "#c4f542" },
  { key: "crawl", label: "Crawl pages", detail: "Home · PDP · Cart", pct: 78, color: "#84cc16" },
  { key: "detect", label: "Detect checklist", detail: "Checklist detectors", pct: 55, color: "#2563eb" },
  { key: "score", label: "Score & report", detail: "0–100 + fixes", pct: 32, color: "#6366f1" },
] as const;

const CARD = cn(
  "group/chart-card relative flex h-full flex-col overflow-hidden rounded-[5px]",
  "border border-[#e8ebe4] bg-white p-5",
  "shadow-[0_1px_0_rgba(17,17,17,0.04),0_10px_28px_rgba(17,17,17,0.05)]",
  "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:-translate-y-0.5 hover:border-[#c4f542]/35 hover:shadow-[0_16px_36px_rgba(17,17,17,0.09)]",
  "dark:border-[#333338] dark:bg-[#171717]",
  "dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
  "dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.48)]",
);

const WEIGHT_LIST_ROW = cn(
  "group/weight-row -mx-2 flex cursor-default items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-all duration-300",
  "first:pt-0 last:pb-0",
  "hover:bg-[#fcfef6] hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.2)]",
  "dark:hover:bg-[#1f2218] dark:hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.15)]",
);

const POINTS_BAR_ROW = cn(
  "group/points-bar -mx-2 cursor-default rounded-lg px-2 py-2 transition-all duration-300",
  "hover:-translate-y-px hover:bg-[#fcfef6] hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.22)]",
  "dark:hover:bg-[#1f2218] dark:hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.18)]",
);

const PIPELINE_ROW = cn(
  "group/pipeline-row -mx-2 cursor-default rounded-lg px-2 py-2 transition-all duration-300",
  "hover:-translate-y-px hover:bg-[#faf5ff] hover:shadow-[inset_0_0_0_1px_rgba(139,92,246,0.22)]",
  "dark:hover:bg-[#1e1a28] dark:hover:shadow-[inset_0_0_0_1px_rgba(167,139,250,0.2)]",
);

const PAGE_TYPE_ROW = cn(
  "group/page-type -mx-2 flex cursor-default items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-all duration-300",
  "first:pt-0 last:pb-0",
  "hover:-translate-y-px hover:bg-[#fff7ed] hover:shadow-[inset_0_0_0_1px_rgba(251,146,60,0.25)]",
  "dark:hover:bg-[#221a14] dark:hover:shadow-[inset_0_0_0_1px_rgba(251,146,60,0.18)]",
);

function groupStats() {
  return CHECKLIST_GROUPS.map((key) => {
    const points = CHECKLIST_POINTS.filter((p) => p.group === key);
    const count = points.length;
    const preview = AUDIT_CATEGORY_PREVIEWS.find((p) => p.key === key);
    const weightPct =
      CHECKLIST_TOTAL_POINTS > 0
        ? Math.round((count / CHECKLIST_TOTAL_POINTS) * 100)
        : 0;
    return {
      key,
      label: preview?.label ?? key,
      count,
      weightPct,
      color: GROUP_HEX[key],
    };
  });
}

function WeightDonut({
  slices,
  activeKey,
  onActiveChange,
}: {
  slices: { key: string; label: string; weightPct: number; count: number; color: string }[];
  activeKey: string | null;
  onActiveChange: (key: string | null) => void;
}) {
  const total = slices.reduce((sum, s) => sum + s.count, 0);
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const r = 62;
  const stroke = 24;
  const holeR = r - stroke;
  const c = 2 * Math.PI * r;
  let offset = 0;

  if (total <= 0) {
    return (
      <div className="flex h-[168px] items-center justify-center text-sm text-[#6b7280]">
        Checklist unavailable
      </div>
    );
  }

  return (
    <div className="relative mx-auto h-[168px] w-[168px] shrink-0">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label="Checklist weight by group"
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#f0f1ef"
          strokeWidth={stroke}
          className="dark:stroke-[#27272a]"
        />
        {slices.map((slice) => {
          const len = (slice.count / total) * c;
          const active = activeKey === slice.key;
          const dimmed = activeKey != null && !active;
          const node = (
            <circle
              key={slice.key}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={slice.color}
              strokeWidth={stroke}
              strokeDasharray={`${len} ${c}`}
              strokeDashoffset={-offset}
              className={cn(
                "cursor-pointer transition-opacity duration-300 ease-out",
                dimmed && "opacity-35",
                active && "opacity-100",
              )}
              style={
                active
                  ? { filter: `drop-shadow(0 0 6px ${slice.color})` }
                  : undefined
              }
              onMouseEnter={() => onActiveChange(slice.key)}
              onMouseLeave={() => onActiveChange(null)}
              aria-label={`${slice.label}: ${slice.weightPct}%`}
            />
          );
          offset += len;
          return node;
        })}
        <circle
          cx={cx}
          cy={cy}
          r={holeR}
          pointerEvents="none"
          className="fill-[#0a0a0a] transition-[filter] duration-300"
          style={
            activeKey
              ? { filter: "drop-shadow(0 0 14px rgba(196,245,66,0.22))" }
              : undefined
          }
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 z-[1] flex flex-col items-center justify-center">
        <span
          className={cn(
            "text-2xl font-semibold tabular-nums text-[#fafafa] transition-colors duration-300",
            activeKey && "text-[#c4f542]",
          )}
        >
          {slices.length}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af]">
          Groups
        </span>
      </div>
    </div>
  );
}

function PageTypeDonut() {
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const r = 62;
  const stroke = 24;
  const holeR = r - stroke;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const total = PAGE_TYPES.reduce((sum, p) => sum + p.share, 0);

  return (
    <div className="relative mx-auto h-[168px] w-[168px] shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#f0f1ef"
          strokeWidth={stroke}
          className="dark:stroke-[#27272a]"
        />
        {PAGE_TYPES.map((page) => {
          const len = (page.share / total) * c;
          const node = (
            <circle
              key={page.key}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={page.color}
              strokeWidth={stroke}
              strokeDasharray={`${len} ${c}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return node;
        })}
        <circle
          cx={cx}
          cy={cy}
          r={holeR}
          pointerEvents="none"
          className="fill-[#0a0a0a]"
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 z-[1] flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums text-[#fafafa]">
          3
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af]">
          Templates
        </span>
      </div>
    </div>
  );
}

function CardHeader({
  icon: Icon,
  title,
  subtitle,
  iconClass,
}: {
  icon: typeof ListChecks;
  title: string;
  subtitle: string;
  iconClass: string;
}) {
  return (
    <header className="mb-4 flex items-start gap-3">
      <span
        className={cn(
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[5px] border transition-[transform,box-shadow] duration-300 group-hover/chart-card:scale-110 group-hover/chart-card:shadow-[0_6px_16px_rgba(196,245,66,0.15)]",
          iconClass,
        )}
      >
        <Icon className="h-[18px] w-[18px]" {...lucideDefaults} />
      </span>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          {toHeadingCase(title)}
        </h3>
        <p className="mt-0.5 text-[12px] leading-5 text-[#6b7280] dark:text-[#a1a1aa]">{subtitle}</p>
      </div>
    </header>
  );
}

export function ScannerChartsSection() {
  const groups = useMemo(() => groupStats(), []);
  const maxPoints = Math.max(1, ...groups.map((g) => g.count));
  const [weightHover, setWeightHover] = useState<string | null>(null);

  return (
    <section className="mt-5 dash-in" aria-label="Scanner checklist charts">
      <div className="mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
          Before you scan
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#111111] transition-colors duration-300 hover:text-[#3f6212] dark:text-[#fafafa] dark:hover:text-[#d9f99d]">
          {toHeadingCase("What this scanner checks")}
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
        {/* 1 — Checklist weight by group */}
        <article className={cn(CARD, "dash-in dash-d1")}>
          <CardHeader
            icon={ListChecks}
            title="Checklist weight by group"
            subtitle="Share of the full conversion checklist each group carries."
            iconClass="border-[#d9f99d] bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#c4f542]"
          />
          <div className="grid flex-1 items-center gap-5 sm:grid-cols-[auto_1fr]">
            <WeightDonut
              slices={groups}
              activeKey={weightHover}
              onActiveChange={setWeightHover}
            />
            <ul className="min-w-0 divide-y divide-[#eef0ea] dark:divide-[#2a2a2a]">
              {groups.map((group) => {
                const active = weightHover === group.key;
                const dimmed = weightHover != null && !active;
                return (
                  <li
                    key={group.key}
                    className={cn(
                      WEIGHT_LIST_ROW,
                      active &&
                        "bg-[#eef6c4]/60 shadow-[inset_0_0_0_1px_rgba(196,245,66,0.35)] dark:bg-[#2a3218]/80",
                      dimmed && "opacity-50",
                    )}
                    onMouseEnter={() => setWeightHover(group.key)}
                    onMouseLeave={() => setWeightHover(null)}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-300",
                          active && "scale-150 shadow-[0_0_10px_currentColor]",
                        )}
                        style={{ backgroundColor: group.color, color: group.color }}
                        aria-hidden
                      />
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "truncate text-[13px] font-semibold text-[#111111] transition-colors duration-300 dark:text-[#f4f4f5]",
                            active && "text-[#3f6212] dark:text-[#e8ff9a]",
                          )}
                        >
                          {toHeadingCase(group.label)}
                        </p>
                        <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                          {group.count} checklist points
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 text-[13px] font-semibold tabular-nums text-[#111111] transition-all duration-300 dark:text-[#fafafa]",
                        active && "scale-110 text-[#c4f542]",
                      )}
                    >
                      {group.weightPct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </article>

        {/* 2 — Points per group bars */}
        <article className={cn(CARD, "dash-in dash-d2")}>
          <CardHeader
            icon={Layers3}
            title="Points per group"
            subtitle="How many detectors run in Urgency, Trust, PDP, and Cart."
            iconClass="border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8] dark:border-[rgba(37,99,235,0.3)] dark:bg-[rgba(37,99,235,0.12)] dark:text-[#93c5fd]"
          />
          <ul className="mt-1 flex flex-1 flex-col justify-center gap-2">
            {groups.map((group, index) => (
              <li key={group.key} className={cn("dash-in", `dash-d${index + 1}`, POINTS_BAR_ROW)}>
                <div className="group/points-head mb-1.5 flex items-center justify-between gap-3 text-[12px]">
                  <span className="flex min-w-0 items-center gap-2 rounded-md px-1 py-0.5 font-semibold text-[#111111] transition-all duration-300 dark:text-[#f4f4f5] group-hover/points-bar:text-[#3f6212] group-hover/points-head:bg-[#eef6c4]/40 dark:group-hover/points-bar:text-[#e8ff9a] dark:group-hover/points-head:bg-[#2a3218]/50">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full transition-[transform,box-shadow] duration-300 group-hover/points-bar:scale-125 group-hover/points-head:scale-150 group-hover/points-bar:shadow-[0_0_8px_currentColor]"
                      style={{ backgroundColor: group.color, color: group.color }}
                      aria-hidden
                    />
                    {toHeadingCase(group.label)}
                  </span>
                  <span className="shrink-0 rounded-md px-1.5 py-0.5 tabular-nums font-semibold text-[#6b7280] transition-all duration-300 dark:text-[#a1a1aa] group-hover/points-bar:scale-105 group-hover/points-bar:text-[#c4f542] hover:bg-[#eef6c4]/60 hover:text-[#3f6212] dark:hover:bg-[#2a3218] dark:hover:text-[#c4f542]">
                    {group.count} pts
                  </span>
                </div>
                <div
                  className={cn(
                    "group/points-track h-2.5 overflow-hidden rounded-[5px] bg-[#f0f1ef] transition-all duration-300",
                    "hover:h-3 hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.35)]",
                    "group-hover/points-bar:bg-[#e8ebe4] group-hover/points-bar:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.15)]",
                    "dark:bg-[#27272a] dark:hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.25)]",
                    "dark:group-hover/points-bar:bg-[#1f1f22]",
                  )}
                >
                  <div
                    className={cn(
                      "h-full rounded-[5px] transition-all duration-500",
                      "group-hover/points-bar:brightness-110 group-hover/points-bar:shadow-[0_0_12px_rgba(196,245,66,0.25)]",
                      "group-hover/points-track:brightness-125 group-hover/points-track:saturate-110",
                      "group-hover/points-track:shadow-[0_0_16px_currentColor]",
                    )}
                    style={{
                      width: `${Math.max(10, (group.count / maxPoints) * 100)}%`,
                      backgroundColor: group.color,
                      color: group.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>

        {/* 3 — Scan pipeline */}
        <article className={cn(CARD, "dash-in dash-d3")}>
          <CardHeader
            icon={GitBranch}
            title="Scan pipeline stages"
            subtitle="How a run moves from URL submit to a scored report."
            iconClass="border-[#ddd6fe] bg-[#f5f3ff] text-[#5b21b6] dark:border-[rgba(99,102,241,0.3)] dark:bg-[rgba(99,102,241,0.12)] dark:text-[#c4b5fd]"
          />
          <ul className="mt-1 flex flex-1 flex-col justify-center gap-2">
            {PIPELINE.map((step, index) => (
              <li key={step.key} className={cn("dash-in", `dash-d${index + 1}`, PIPELINE_ROW)}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5 rounded-md px-1 py-0.5 transition-colors duration-300 group-hover/pipeline-row:bg-[#ede9fe]/50 dark:group-hover/pipeline-row:bg-[#2a2438]/60">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] text-[11px] font-bold text-[#0a0a0a] transition-transform duration-300 group-hover/pipeline-row:scale-110 group-hover/pipeline-row:shadow-[0_4px_12px_rgba(99,102,241,0.35)]"
                      style={{ backgroundColor: step.color }}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#111111] transition-colors duration-300 dark:text-[#f4f4f5] group-hover/pipeline-row:text-[#5b21b6] dark:group-hover/pipeline-row:text-[#ddd6fe]">
                        {toHeadingCase(step.label)}
                      </p>
                      <p className="text-[11px] text-[#6b7280] transition-colors duration-300 dark:text-[#a1a1aa] group-hover/pipeline-row:text-[#6b7280] dark:group-hover/pipeline-row:text-[#c4b5fd]">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="group/pipeline-track h-2 overflow-hidden rounded-[5px] bg-[#f0f1ef] transition-all duration-300 hover:h-2.5 hover:shadow-[inset_0_0_0_1px_rgba(139,92,246,0.3)] dark:bg-[#27272a] dark:hover:shadow-[inset_0_0_0_1px_rgba(167,139,250,0.25)]">
                  <div
                    className="h-full rounded-[5px] transition-all duration-500 group-hover/pipeline-row:brightness-110 group-hover/pipeline-track:brightness-125 group-hover/pipeline-track:shadow-[0_0_14px_currentColor]"
                    style={{ width: `${step.pct}%`, backgroundColor: step.color, color: step.color }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>

        {/* 4 — Page types covered */}
        <article className={cn(CARD, "dash-in dash-d4")}>
          <CardHeader
            icon={FileSearch}
            title="Page types covered"
            subtitle="Templates the crawler prioritizes on a public storefront."
            iconClass="border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] dark:border-[rgba(245,158,11,0.3)] dark:bg-[rgba(245,158,11,0.12)] dark:text-[#fcd34d]"
          />
          <div className="grid flex-1 items-center gap-5 sm:grid-cols-[auto_1fr]">
            <PageTypeDonut />
            <ul className="min-w-0 divide-y divide-[#eef0ea] dark:divide-[#2a2a2a]">
              {PAGE_TYPES.map((page) => (
                <li key={page.key} className={PAGE_TYPE_ROW}>
                  <div className="flex min-w-0 items-center gap-2.5 rounded-md px-1 py-0.5 transition-colors duration-300 group-hover/page-type:bg-[#fff7ed]/80 dark:group-hover/page-type:bg-[#2a1f14]/50">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full transition-[transform,box-shadow] duration-300 group-hover/page-type:scale-125 group-hover/page-type:shadow-[0_0_10px_currentColor]"
                      style={{ backgroundColor: page.color, color: page.color }}
                      aria-hidden
                    />
                    <p className="text-[13px] font-semibold text-[#111111] transition-colors duration-300 dark:text-[#f4f4f5] group-hover/page-type:text-[#9a3412] dark:group-hover/page-type:text-[#fcd34d]">
                      {toHeadingCase(page.label)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md px-1.5 py-0.5 text-[13px] font-semibold tabular-nums text-[#111111] transition-all duration-300 dark:text-[#fafafa] group-hover/page-type:scale-105 group-hover/page-type:text-[#f59e0b] hover:bg-[#fff7ed] hover:text-[#ea580c] dark:hover:bg-[#2a1f14] dark:hover:text-[#fcd34d]">
                    {page.share}%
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
