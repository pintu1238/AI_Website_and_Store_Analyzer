import Link from "next/link";

import { auditOpenPath, type Audit, type AuditFinding } from "@/api/audits";
import type { Website } from "@/api/websites";
import { Button } from "@/components/ui/Button";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { relativeTime } from "@/lib/time";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const DASHBOARD_TIPS = [
  "Scan homepage, a product page, and cart for the fullest 21-point checklist coverage.",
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
  if (s === "critical" || s === "high") return "border-red-200 bg-red-50 text-red-900";
  if (s === "medium") return "border-amber-200 bg-amber-50 text-amber-950";
  return "border-[#e5e7eb] bg-[#f4f5f3] text-[#111111]";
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
      description: `${CHECKLIST_TOTAL_POINTS} checklist detectors across four conversion groups.`,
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

  return (
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <article className="dash-in dash-d5 overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                {toHeadingCase("Workspace setup")}
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight text-[#111111]">
                {toHeadingCase("Getting started")}
              </h3>
              <p className="mt-1 text-sm text-[#6b7280]">
                {completedSteps} of {steps.length} steps complete — follow the checklist once, then
                rescan when you ship fixes.
              </p>
            </div>
            <span className="rounded-full border border-[#c4f542]/40 bg-[#c4f542]/25 px-3 py-1 text-xs font-bold tabular-nums text-[#111111]">
              {completedSteps}/{steps.length}
            </span>
          </div>

          <ol className="relative mt-6 space-y-0">
            <span
              className="absolute bottom-3 left-[15px] top-3 w-px bg-[#e5e7eb]"
              aria-hidden
            />
            {steps.map((step, index) => (
              <li
                key={step.id}
                className={cn(
                  "relative flex gap-4 pb-5 last:pb-0",
                  index === steps.length - 1 && "pb-0",
                )}
              >
                <span
                  className={cn(
                    "relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    step.done
                      ? "bg-[#c4f542] text-[#111111] ring-2 ring-[#c4f542]/40"
                      : "border border-[#e5e7eb] bg-white text-[#6b7280]",
                  )}
                >
                  {step.done ? "✓" : index + 1}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      step.done ? "text-[#6b7280] line-through decoration-[#c4f542]/60" : "text-[#111111]",
                    )}
                  >
                    {toHeadingCase(step.title)}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-[#6b7280]">{step.description}</p>
                  {!step.done && (
                    <Link
                      href={step.href}
                      className="mt-2 inline-flex text-xs font-semibold text-[#111111] underline decoration-[#c4f542] underline-offset-2 hover:decoration-2"
                    >
                      {toHeadingCase(step.cta)} →
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="dash-in dash-d6 flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#c4f542]/55 bg-white p-6 shadow-sm sm:p-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              {toHeadingCase("Suggested next step")}
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase(nextStep.title)}
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#6b7280]">{nextStep.description}</p>
          </div>
          <div className="mt-6 space-y-3">
            <Button href={nextStep.href} className="w-full" size="md">
              {toHeadingCase(nextStep.cta)}
            </Button>
            <p className="text-center text-[11px] leading-relaxed text-[#6b7280]">
              Tip: {DASHBOARD_TIPS[tipIndex % DASHBOARD_TIPS.length]}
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

  return (
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <article className="dash-in rounded-[1.75rem] border border-[#e5e7eb] bg-white p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#111111]">
                {toHeadingCase("Top missing features")}
              </h3>
              <p className="mt-0.5 text-xs text-[#6b7280]">
                From your latest completed scan — fix these before polish work.
              </p>
            </div>
            {latest && (
              <Link
                href={auditOpenPath(latest)}
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                {toHeadingCase("Full report")} →
              </Link>
            )}
          </div>

          {!ready ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-[#f4f5f3]" />
              ))}
            </div>
          ) : topFindings.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#e5e7eb] bg-[#f4f5f3]/80 px-5 py-8 text-center">
              <p className="text-sm font-medium text-[#111111]">
                {toHeadingCase(
                  latest?.status === "completed"
                    ? "No missing features flagged"
                    : "No findings yet",
                )}
              </p>
              <p className="mt-1 text-xs text-[#6b7280]">
                {latest?.status === "completed"
                  ? "Your latest scan passed all checklist items we detected — or open the full report for details."
                  : latest
                    ? `Latest scan is ${latest.status}. When it completes, top missing items show here.`
                    : "Run a scan from the scanner — missing checklist items will show up here."}
              </p>
              <Button
                href={
                  latest?.status === "completed" && latest
                    ? auditOpenPath(latest)
                    : ROUTES.scanner
                }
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
                  className={cn(
                    "rounded-2xl border px-4 py-3.5 transition hover:shadow-sm",
                    severityTone(finding.severity),
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/80 text-xs font-bold text-[#111111]">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug">{finding.title}</p>
                      {finding.detail ? (
                        <p className="mt-1 text-xs leading-5 opacity-80">{finding.detail}</p>
                      ) : null}
                      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-70">
                        {finding.category.replaceAll("_", " ")} · {finding.severity}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="dash-in rounded-[1.75rem] border border-[#e5e7eb] bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#111111]">{toHeadingCase("Recent activity")}</h3>
              <p className="mt-0.5 text-xs text-[#6b7280]">
                Stores saved and scans across your workspace
              </p>
            </div>
          </div>

          {!ready ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-[#f4f5f3]" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <p className="mt-6 text-sm text-[#6b7280]">
              Activity appears when you save stores or run scans.
            </p>
          ) : (
            <ul className="mt-5 space-y-1">
              {activity.map((event) => (
                <li
                  key={event.id}
                  className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition hover:bg-[#f4f5f3]"
                >
                  <span
                    className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", activityDot(event.kind))}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#111111]">{toHeadingCase(event.label)}</p>
                    <p className="truncate text-xs text-[#6b7280]">{event.detail}</p>
                  </div>
                  <time className="shrink-0 text-[10px] tabular-nums text-[#6b7280]">
                    {relativeTime(event.time)}
                  </time>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={ROUTES.history}
            className="mt-4 inline-flex text-xs font-semibold text-[#111111] hover:underline"
          >
            {toHeadingCase("Open full history")} →
          </Link>
        </article>
      </section>
  );
}

export function DashboardExplainerSection({ tipIndex }: { tipIndex: number }) {
  return (
    <>
      <section className="mt-6">
        <article className="dash-in overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white p-6 sm:p-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              {toHeadingCase("Conversion checklist")}
            </p>
            <h3 className="mt-1 text-xl font-semibold text-[#111111]">
              {toHeadingCase(`What the ${CHECKLIST_TOTAL_POINTS}-point scan covers`)}
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#6b7280]">
              Four weighted groups on every storefront crawl — urgency, trust, product page, and cart.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIT_CATEGORY_PREVIEWS.map((group, index) => (
              <div
                key={group.key}
                className={cn(
                  "rounded-2xl border border-[#e5e7eb] bg-[#f4f5f3]/60 p-4 transition hover:border-[#c4f542]/50 hover:bg-white hover:shadow-[0_8px_24px_rgba(17,17,17,0.06)]",
                  `dash-d${index + 1}`,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#111111]">{group.label}</p>
                  <span className="rounded-full bg-[#c4f542] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                    {group.weight}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-[#6b7280]">{group.description}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dash-in mt-6 overflow-hidden rounded-[1.25rem] border border-[#c4f542]/50 bg-gradient-to-r from-[#c4f542]/35 via-[#f4f5f3] to-[#c4f542]/20 px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-6">
        <p className="text-sm font-semibold text-[#111111]">
          <span className="mr-2 rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#c4f542]">
            {toHeadingCase("Pro tip")}
          </span>
          {DASHBOARD_TIPS[tipIndex % DASHBOARD_TIPS.length]}
        </p>
        <Link
          href={ROUTES.scanner}
          className="mt-3 inline-flex shrink-0 text-sm font-bold text-[#111111] underline decoration-[#111111] underline-offset-4 sm:mt-0 hover:decoration-2"
        >
          {toHeadingCase("Run scan now")} →
        </Link>
      </section>
    </>
  );
}