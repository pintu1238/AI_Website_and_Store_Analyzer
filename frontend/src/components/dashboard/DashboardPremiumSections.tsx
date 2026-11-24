import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  History,
  RefreshCw,
  ScanSearch,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { auditDetailPath, auditOpenPath, type Audit, type AuditFinding } from "@/api/audits";
import type { Website } from "@/api/websites";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { relativeTime } from "@/lib/time";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const NEXT_STEP_VISUAL: Record<
  string,
  { icon: LucideIcon; chips: string[]; before: string; after: string }
> = {
  store: {
    icon: Sparkles,
    chips: ["Save URL", "Workspace", "Ready"],
    before: "0",
    after: "1",
  },
  scan: {
    icon: ScanSearch,
    chips: ["Checklist", "9 groups", "Live"],
    before: "—",
    after: "Run",
  },
  report: {
    icon: History,
    chips: ["Score", "Findings", "Groups"],
    before: "Scan",
    after: "Report",
  },
  fix: {
    icon: CheckCircle2,
    chips: ["Trust", "Urgency", "Cart"],
    before: "Gaps",
    after: "Ship",
  },
  rescan: {
    icon: RefreshCw,
    chips: ["Compare", "History", "Lift"],
    before: "62",
    after: "78",
  },
};

const DASHBOARD_TIPS = [
  "Scan homepage, a product page, and cart for the fullest checklist coverage.",
  "Save stores under Reports so you can rescan after theme updates without re-pasting URLs.",
  "Start with Trust and Urgency groups — they often move conversion scores fastest.",
  "Re-run a scan after fixes to prove score lift in History.",
] as const;

type ActivityItem = {
  id: string;
  label: string;
  detail: string;
  time: string;
  kind: "store" | "scan" | "complete" | "fail";
};

type OnboardingStep = {
  id: string;
  title: string;
  description: string;
  done: boolean;
  href: string;
  cta: string;
};

function severityTone(severity: string) {
  const s = severity.toLowerCase();
  if (s === "critical" || s === "high") {
    return "border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-100";
  }
  if (s === "medium") {
    return "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-100";
  }
  return "border-[#e5e7eb] bg-[#f4f5f3] text-[#111111] dark:border-[#333338] dark:bg-[#141416] dark:text-[#f4f4f5]";
}

function activityDot(kind: ActivityItem["kind"]) {
  const map: Record<ActivityItem["kind"], string> = {
    store: "bg-[#111111]",
    scan: "bg-[#f59e0b]",
    complete: "bg-[#c4f542]",
    fail: "bg-[#ef4444]",
  };
  return map[kind];
}

export function buildOnboardingSteps(
  websiteCount: number,
  audits: Audit[],
  latest: Audit | undefined,
): OnboardingStep[] {
  const hasCompleted = audits.some((a) => a.status === "completed");
  const latestDone = latest?.status === "completed";
  const multiScan = audits.length >= 2;

  return [
    {
      id: "store",
      title: "Save a storefront",
      description: "Add a public Shopify or D2C URL to your workspace.",
      done: websiteCount > 0,
      href: ROUTES.websites,
      cta: "Open reports",
    },
    {
      id: "scan",
      title: "Run your first scan",
      description: "Checklist detectors across four conversion groups.",
      done: audits.length > 0,
      href: ROUTES.scanner,
      cta: "Open scanner",
    },
    {
      id: "report",
      title: "Review the report",
      description: "See scores, missing features, and group breakdowns.",
      done: latestDone,
      href: latest ? auditOpenPath(latest) : ROUTES.history,
      cta: "View report",
    },
    {
      id: "fix",
      title: "Fix top missing items",
      description: "Ship the highest-impact checklist gaps first.",
      done:
        latestDone &&
        ((latest?.findings_preview?.length ?? 0) === 0 || multiScan),
      href: latest ? auditOpenPath(latest) : ROUTES.scanner,
      cta: "See findings",
    },
    {
      id: "rescan",
      title: "Rescan & compare",
      description: "Prove score lift in History after theme changes.",
      done: multiScan,
      href: ROUTES.scanner,
      cta: "Scan again",
    },
  ];
}

export function buildActivityFeed(audits: Audit[], websites: Website[]): ActivityItem[] {
  const events: ActivityItem[] = [];

  for (const site of websites) {
    events.push({
      id: `site-${site.id}`,
      label: "Store saved",
      detail: site.display_name ?? site.domain,
      time: site.created_at,
      kind: "store",
    });
  }

  for (const audit of audits) {
    const domain = audit.website?.domain ?? "Store";
    events.push({
      id: `audit-start-${audit.id}`,
      label: "Scan started",
      detail: domain,
      time: audit.created_at,
      kind: "scan",
    });
    if (audit.status === "completed" && audit.finished_at) {
      events.push({
        id: `audit-done-${audit.id}`,
        label: "Scan completed",
        detail: `${domain}${audit.overall_score != null ? ` · ${Math.round(Number(audit.overall_score))}/100` : ""}`,
        time: audit.finished_at,
        kind: "complete",
      });
    }
    if (audit.status === "failed") {
      events.push({
        id: `audit-fail-${audit.id}`,
        label: "Scan failed",
        detail: domain,
        time: audit.finished_at ?? audit.updated_at,
        kind: "fail",
      });
    }
  }

  return events
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 8);
}

export function scoreDeltaForLatest(audits: Audit[]): number | null {
  const completed = audits.filter((a) => a.status === "completed" && a.overall_score != null);
  if (completed.length < 2) return null;
  const [current, previous] = completed;
  if (current.website_id !== previous.website_id) return null;
  const cur = Number(current.overall_score);
  const prev = Number(previous.overall_score);
  if (Number.isNaN(cur) || Number.isNaN(prev)) return null;
  const cur100 = cur <= 10 ? cur * 10 : cur;
  const prev100 = prev <= 10 ? prev * 10 : prev;
  return Math.round(cur100 - prev100);
}

export function DashboardOnboardingSection({
  websiteCount,
  audits,
  latest,
  tipIndex,
}: {
  websiteCount: number;
  audits: Audit[];
  latest: Audit | undefined;
  tipIndex: number;
}) {
  const steps = buildOnboardingSteps(websiteCount, audits, latest);
  const completedSteps = steps.filter((s) => s.done).length;
  const nextStep = steps.find((s) => !s.done) ?? steps[steps.length - 1];
  const nextVisual = NEXT_STEP_VISUAL[nextStep.id] ?? NEXT_STEP_VISUAL.rescan;
  const NextIcon = nextVisual.icon;

  const onboardCard =
    "group/onboard-card overflow-hidden rounded-[10px] border transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/35 hover:shadow-[0_16px_36px_rgba(17,17,17,0.08)] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.48)]";

  const stepRow =
    "group/step-row relative flex gap-4 rounded-lg px-2 py-1 -mx-2 pb-5 transition-[background-color,transform,box-shadow] duration-200 last:pb-0 hover:-translate-y-px hover:bg-[#f4f5f3] hover:shadow-[0_4px_14px_rgba(17,17,17,0.05)] dark:hover:bg-[#1f1f22] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.32)]";

  return (
      <section className="dash-pair-grid dash-pair-grid--onboard mt-6">
        <article
          className={cn(
            "dash-in dash-d5 bg-white p-6 sm:p-7 dark:border-[#333338] dark:bg-[#171717]",
            onboardCard,
            "border-[#e5e7eb]",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-[#6b7280] transition-colors duration-300 group-hover/onboard-card:text-[#52525b] dark:text-[#a1a1aa] dark:group-hover/onboard-card:text-[#d4d4d8]">
                {toHeadingCase("Workspace setup")}
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/onboard-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/onboard-card:text-[#d9f99d]">
                {toHeadingCase("Getting started")}
              </h3>
              <p className="mt-1 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
                {completedSteps} of {steps.length}{" "}
                {toHeadingCase(
                  "steps complete — follow the checklist once, then rescan when you ship fixes.",
                )}
              </p>
            </div>
            <span className="rounded-full border border-[#c4f542]/40 bg-[#c4f542] px-3 py-1 text-xs font-bold tabular-nums text-[#0a0a0a] shadow-sm transition-[transform,box-shadow,background-color] duration-300 group-hover/onboard-card:scale-105 group-hover/onboard-card:shadow-[0_6px_18px_rgba(196,245,66,0.35)] dark:border-transparent dark:group-hover/onboard-card:bg-[#d9f99d]">
              {completedSteps}/{steps.length}
            </span>
          </div>

          <ol className="relative mt-6 space-y-0">
            <span
              className="pointer-events-none absolute left-[15px] top-4 bottom-8 z-0 w-px bg-[#e5e7eb] dark:bg-[#3f3f46]"
              aria-hidden
            />
            {steps.map((step, index) => (
              <li
                key={step.id}
                className={cn(stepRow, index === steps.length - 1 && "pb-0")}
              >
                <span
                  className={cn(
                    "relative z-[2] flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-[transform,box-shadow] duration-200 group-hover/step-row:scale-110",
                    step.done
                      ? "bg-[#c4f542] text-[#0a0a0a] ring-2 ring-[#c4f542]/40 group-hover/step-row:shadow-[0_4px_12px_rgba(196,245,66,0.35)] dark:text-[#0a0a0a]"
                      : "border border-[#e5e7eb] bg-white text-[#6b7280] group-hover/step-row:border-[#c4f542]/45 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#a1a1aa] dark:group-hover/step-row:border-[rgba(196,245,66,0.35)]",
                  )}
                >
                  {step.done ? "✓" : index + 1}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p
                    className={cn(
                      "text-sm font-semibold transition-colors duration-200",
                      step.done
                        ? "text-[#6b7280] group-hover/step-row:text-[#3f6212] dark:text-[#a1a1aa] dark:group-hover/step-row:text-[#d9f99d]"
                        : "text-[#111111] group-hover/step-row:text-[#0f172a] dark:text-[#fafafa] dark:group-hover/step-row:text-[#e8ff9a]",
                    )}
                  >
                    {toHeadingCase(step.title)}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-[#6b7280] dark:text-[#d4d4d8]">
                    {toHeadingCase(step.description)}
                  </p>
                  {!step.done && (
                    <Link
                      href={step.href}
                      className="mt-2 inline-flex rounded-md text-xs font-semibold text-[#111111] underline decoration-[#c4f542] underline-offset-2 transition-[transform,color,background-color,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#eef6c4]/60 hover:px-1.5 hover:py-0.5 hover:decoration-2 hover:shadow-[0_2px_10px_rgba(196,245,66,0.12)] dark:text-[#fafafa] dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a]"
                    >
                      {toHeadingCase(step.cta)} →
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article
          className={cn(
            "dash-in dash-d6 group/onboard-next relative flex flex-col justify-between border border-[#c4f542]/55 bg-white p-6 shadow-sm sm:p-7 dark:border-[rgba(196,245,66,0.28)] dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
            onboardCard,
            "hover:border-[#c4f542]/65 dark:hover:border-[rgba(196,245,66,0.45)]",
          )}
        >
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#6b7280] transition-colors duration-300 group-hover/onboard-next:text-[#52525b] dark:text-[#d4d4d8] dark:group-hover/onboard-next:text-[#e4e4e7]">
                  {toHeadingCase("Suggested next step")}
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/onboard-next:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/onboard-next:text-[#e8ff9a]">
                  {toHeadingCase(nextStep.title)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                  {toHeadingCase(nextStep.description)}
                </p>
              </div>
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-[#111111] text-[#c4f542] shadow-[0_10px_24px_rgba(17,17,17,0.2)] transition-[transform,box-shadow,border-color] duration-300 group-hover/onboard-next:scale-110 group-hover/onboard-next:border-[#c4f542]/55 group-hover/onboard-next:shadow-[0_12px_28px_rgba(196,245,66,0.25)] dark:border-[rgba(196,245,66,0.35)] dark:bg-[#0a0a0a] dark:text-[#c4f542] dark:shadow-none">
                <NextIcon className="h-5 w-5 transition-transform duration-300 group-hover/onboard-next:rotate-12" strokeWidth={2.25} aria-hidden />
              </span>
            </div>

            <div className="mt-5 overflow-hidden rounded-[10px] border border-[#c4f542]/35 bg-gradient-to-br from-[#eef6c4]/90 via-white to-[#f4f5f3] p-3.5 transition-[border-color,box-shadow,background-color] duration-300 group-hover/onboard-next:border-[#c4f542]/55 group-hover/onboard-next:shadow-[0_8px_24px_rgba(196,245,66,0.12)] dark:border-[rgba(196,245,66,0.22)] dark:bg-[#141416] dark:bg-none dark:group-hover/onboard-next:border-[rgba(196,245,66,0.38)]">
              <div className="flex items-center gap-2.5">
                <div className="group/before-stat flex min-w-0 flex-1 cursor-default flex-col items-center rounded-[8px] border border-[#e5e7eb] bg-white/90 px-2.5 py-2.5 shadow-sm transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-[#c4f542]/35 hover:bg-white hover:shadow-[0_4px_14px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#1c1c1f] dark:shadow-none dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#222225]">
                  <p className="text-[9px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                    {toHeadingCase("Before")}
                  </p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[#6b7280] transition-transform duration-200 group-hover/before-stat:scale-105 dark:text-[#d4d4d8]">
                    {nextVisual.before}
                  </p>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4f542] text-[#0a0a0a] shadow-sm transition-[transform,box-shadow] duration-300 group-hover/onboard-next:scale-110 group-hover/onboard-next:shadow-[0_6px_16px_rgba(196,245,66,0.4)] dark:text-[#0a0a0a]">
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                </span>
                <div className="group/after-stat flex min-w-0 flex-1 cursor-default flex-col items-center rounded-[8px] border border-[#c4f542]/50 bg-[#111111] px-2.5 py-2.5 shadow-sm transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-[#c4f542]/70 hover:shadow-[0_6px_18px_rgba(196,245,66,0.25)] dark:border-[rgba(196,245,66,0.35)] dark:bg-[#0a0a0a] dark:hover:bg-[#141414]">
                  <p className="text-[9px] font-semibold text-[#c4f542]/80">
                    {toHeadingCase("After")}
                  </p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[#c4f542] transition-transform duration-200 group-hover/after-stat:scale-105">
                    {nextVisual.after}
                  </p>
                </div>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {nextVisual.chips.map((chip) => (
                  <li
                    key={chip}
                    className="cursor-default rounded-full border border-[#c4f542]/40 bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#3f6212] transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:border-[#c4f542]/60 hover:bg-[#eef6c4] hover:shadow-[0_2px_10px_rgba(196,245,66,0.15)] dark:border-[rgba(196,245,66,0.25)] dark:bg-[#1c1c1f] dark:text-[#d9f99d] dark:hover:border-[rgba(196,245,66,0.45)] dark:hover:bg-[#252a1a]"
                  >
                    {toHeadingCase(chip)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="relative mt-5 space-y-3">
            <Button
              href={nextStep.href}
              className="w-full font-semibold text-[#0a0a0a] shadow-[0_8px_22px_rgba(196,245,66,0.32)] hover:shadow-[0_12px_30px_rgba(196,245,66,0.48)]"
              size="md"
            >
              {toHeadingCase(nextStep.cta)}
            </Button>
            <p className="text-center text-[11px] leading-relaxed text-[#6b7280] transition-colors duration-300 group-hover/onboard-next:text-[#52525b] dark:text-[#a1a1aa] dark:group-hover/onboard-next:text-[#d4d4d8]">
              {toHeadingCase("Tip")}: {toHeadingCase(DASHBOARD_TIPS[tipIndex % DASHBOARD_TIPS.length])}
            </p>
          </div>
        </article>
      </section>
  );
}

export function DashboardInsightsSection({
  audits,
  websites,
  latest,
  ready,
}: {
  audits: Audit[];
  websites: Website[];
  latest: Audit | undefined;
  ready: boolean;
}) {
  const activity = buildActivityFeed(audits, websites);
  const topFindings: AuditFinding[] = (latest?.findings_preview ?? []).slice(0, 3);
  const storeName = latest?.website?.display_name ?? latest?.website?.domain ?? null;
  const fullReportHref =
    latest && (latest.status === "completed" || latest.status === "failed")
      ? auditDetailPath(latest.id)
      : latest
        ? auditOpenPath(latest)
        : ROUTES.scanner;

  const insightsCard =
    "group/insights-card overflow-hidden rounded-[10px] border transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/35 hover:shadow-[0_16px_36px_rgba(17,17,17,0.08)] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.48)]";

  const findingRow =
    "group/finding-row rounded-[10px] border px-4 py-3.5 transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-px hover:shadow-[0_8px_22px_rgba(17,17,17,0.08)] dark:hover:shadow-[0_10px_26px_rgba(0,0,0,0.38)]";

  const activityRow =
    "group/activity-row flex items-start gap-3 rounded-[10px] px-2 py-2.5 transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#f4f5f3] hover:shadow-[0_4px_14px_rgba(17,17,17,0.06)] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.32)]";

  const insightsLink =
    "inline-flex rounded-md text-xs font-semibold text-[#111111] underline-offset-2 transition-[transform,color,background-color,box-shadow,text-decoration] duration-200 hover:-translate-y-px hover:bg-[#eef6c4]/60 hover:px-2 hover:py-1 hover:text-[#3f6212] hover:underline hover:decoration-[#c4f542] hover:shadow-[0_2px_10px_rgba(196,245,66,0.12)] dark:text-[#fafafa] dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a]";

  return (
      <section className="dash-pair-grid dash-pair-grid--insights mt-6">
        <article
          className={cn(
            "dash-in border-[#e5e7eb] bg-white p-6 sm:p-7 dark:border-[#333338] dark:bg-[#171717]",
            insightsCard,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#111111] transition-colors duration-300 group-hover/insights-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/insights-card:text-[#d9f99d]">
                {toHeadingCase("Top missing features")}
              </h3>
              <p className="mt-0.5 text-xs text-[#6b7280] transition-colors duration-300 group-hover/insights-card:text-[#52525b] dark:text-[#a1a1aa] dark:group-hover/insights-card:text-[#d4d4d8]">
                {storeName
                  ? toHeadingCase(
                      `From the latest completed scan of ${storeName} — fix these before polish work.`,
                    )
                  : toHeadingCase(
                      "From your latest completed scan — fix these before polish work.",
                    )}
              </p>
            </div>
            {latest && (
              <Link href={fullReportHref} className={insightsLink}>
                {toHeadingCase("Full report")} →
              </Link>
            )}
          </div>

          {!ready ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-[10px] bg-[#f4f5f3]" />
              ))}
            </div>
          ) : topFindings.length === 0 ? (
            <div className="mt-6 rounded-[10px] border border-dashed border-[#e5e7eb] bg-[#f4f5f3]/80 px-5 py-8 text-center transition-[border-color,background-color,box-shadow] duration-300 hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/50 hover:shadow-[0_8px_24px_rgba(196,245,66,0.1)] dark:border-[#3f3f46] dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1a1c14]">
              <p className="text-sm font-medium text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase(
                  latest?.status === "completed"
                    ? "No missing features flagged"
                    : "No findings yet",
                )}
              </p>
              <p className="mt-1 text-xs text-[#6b7280]">
                {latest?.status === "completed"
                  ? toHeadingCase(
                      "Your latest scan passed all checklist items we detected — or open the full report for details.",
                    )
                  : latest
                    ? toHeadingCase(
                        `Latest scan is ${latest.status}. When it completes, top missing items show here.`,
                      )
                    : toHeadingCase(
                        "Run a scan from the scanner — missing checklist items will show up here.",
                      )}
              </p>
              <Button
                href={latest?.status === "completed" ? fullReportHref : ROUTES.scanner}
                size="sm"
                className="mt-4"
              >
                {toHeadingCase(
                  latest?.status === "completed" ? "Open full report" : "Start a scan",
                )}
              </Button>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {topFindings.map((finding, index) => (
                <li
                  key={finding.id}
                  className={cn(findingRow, severityTone(finding.severity), "hover:border-[#c4f542]/40 dark:hover:border-[rgba(196,245,66,0.32)]")}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-white/80 text-xs font-bold text-[#111111] transition-[transform,box-shadow] duration-200 group-hover/finding-row:scale-110 group-hover/finding-row:shadow-[0_4px_12px_rgba(196,245,66,0.2)] dark:bg-[#0a0a0a] dark:text-[#c4f542]">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug transition-colors duration-200 group-hover/finding-row:text-[#0f172a] dark:group-hover/finding-row:text-[#fef3c7]">
                        {toHeadingCase(finding.title)}
                      </p>
                      {finding.detail ? (
                        <p className="mt-1 text-xs leading-5 opacity-80">
                          {toHeadingCase(finding.detail)}
                        </p>
                      ) : null}
                      <p className="mt-1.5 text-[10px] font-semibold opacity-70">
                        {toHeadingCase(finding.category.replaceAll("_", " "))} ·{" "}
                        {toHeadingCase(finding.severity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article
          className={cn(
            "dash-in border-[#e5e7eb] bg-white p-6 sm:p-7 dark:border-[#333338] dark:bg-[#171717]",
            insightsCard,
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#111111] transition-colors duration-300 group-hover/insights-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/insights-card:text-[#d9f99d]">
                {toHeadingCase("Recent activity")}
              </h3>
              <p className="mt-0.5 text-xs text-[#6b7280] transition-colors duration-300 group-hover/insights-card:text-[#52525b] dark:text-[#a1a1aa] dark:group-hover/insights-card:text-[#d4d4d8]">
                {toHeadingCase("Stores saved and scans across your workspace")}
              </p>
            </div>
          </div>

          {!ready ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-[10px] bg-[#f4f5f3]" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <p className="mt-6 text-sm text-[#6b7280]">
              {toHeadingCase("Activity appears when you save stores or run scans.")}
            </p>
          ) : (
            <ul className="mt-5 space-y-1">
              {activity.map((event) => (
                <li key={event.id} className={activityRow}>
                  <span
                    className={cn(
                      "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-200 group-hover/activity-row:scale-125",
                      activityDot(event.kind),
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#111111] transition-colors duration-200 group-hover/activity-row:text-[#0f172a] dark:text-[#fafafa] dark:group-hover/activity-row:text-[#e8ff9a]">
                      {toHeadingCase(event.label)}
                    </p>
                    <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                      {toHeadingCase(event.detail)}
                    </p>
                  </div>
                  <time className="shrink-0 text-[10px] tabular-nums text-[#6b7280] transition-colors duration-200 group-hover/activity-row:text-[#111111] dark:group-hover/activity-row:text-[#c4f542]">
                    {relativeTime(event.time)}
                  </time>
                </li>
              ))}
            </ul>
          )}
          <Link href={ROUTES.history} className={cn(insightsLink, "mt-4")}>
            {toHeadingCase("Open full history")} →
          </Link>
        </article>
      </section>
  );
}

export function DashboardExplainerSection({ tipIndex }: { tipIndex: number }) {
  return (
    <>
      <section className="group/pro-tip dash-tip-strip dash-in mt-6 overflow-hidden rounded-[10px] border border-[#c4f542]/50 bg-gradient-to-r from-[#c4f542]/35 via-[#f4f5f3] to-[#c4f542]/20 px-5 py-4 transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/65 hover:from-[#c4f542]/45 hover:shadow-[0_14px_36px_rgba(196,245,66,0.18)] dark:border-[rgba(196,245,66,0.28)] dark:bg-[#171717] dark:bg-none dark:hover:border-[rgba(196,245,66,0.45)] dark:hover:bg-[#1a1c14] dark:hover:shadow-[0_16px_40px_rgba(196,245,66,0.12)] sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-6">
        <p className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover/pro-tip:text-[#0f172a] dark:text-[#f4f4f5] dark:group-hover/pro-tip:text-[#fafafa]">
          <span className="mr-2 inline-block rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-bold text-[#c4f542] shadow-sm transition-[transform,box-shadow,background-color] duration-300 group-hover/pro-tip:scale-105 group-hover/pro-tip:bg-[#0a0a0a] group-hover/pro-tip:shadow-[0_4px_12px_rgba(196,245,66,0.25)] dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:group-hover/pro-tip:bg-[#d9f99d]">
            {toHeadingCase("Pro tip")}
          </span>
          {toHeadingCase(DASHBOARD_TIPS[tipIndex % DASHBOARD_TIPS.length])}
        </p>
        <Link
          href={ROUTES.scanner}
          className="mt-3 inline-flex shrink-0 rounded-md text-sm font-bold text-[#111111] underline decoration-[#111111] underline-offset-4 transition-[transform,color,background-color,box-shadow,text-decoration-thickness] duration-200 hover:-translate-y-px hover:bg-[#eef6c4]/70 hover:px-2.5 hover:py-1 hover:decoration-2 hover:shadow-[0_4px_14px_rgba(196,245,66,0.15)] dark:text-[#c4f542] dark:decoration-[#c4f542]/60 dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a] sm:mt-0"
        >
          {toHeadingCase("Run scan now")} →
        </Link>
      </section>
    </>
  );
}