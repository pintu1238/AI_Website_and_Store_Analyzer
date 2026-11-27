"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Loader2,
  Radio,
  XCircle,
} from "lucide-react";

import {
  auditDetailPath,
  auditProgressPath,
  cancelAudit,
  fetchAuditById,
  retryAudit,
  type Audit,
} from "@/api/audits";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { getScanTheaterCopy, THEATER_STAGES } from "@/lib/scanTheater";
import { toMainTitleCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

function currentStageIndex(
  status: string,
  progress: number,
  stage?: string | null,
): number {
  if (status === "failed" || status === "cancelled") return -1;
  if (status === "completed" || progress >= 100 || stage === "done") {
    return THEATER_STAGES.length - 1;
  }
  if (status === "queued" || status === "pending" || progress <= 0) return 0;
  if (stage === "sitemap" || stage === "starting" || progress < 25) return 1;
  if (stage === "crawling" || stage === "links_done" || progress < 65) return 2;
  if (stage === "screenshots" || progress < 80) return 3;
  if (stage === "extracting" || progress < 90) return 4;
  if (stage === "analyzing" || progress < 95) return 5;
  if (
    stage === "recommending" ||
    stage === "finalizing" ||
    progress < 100
  ) {
    return 6;
  }
  return THEATER_STAGES.length - 1;
}

export default function AuditProgressClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const auditId = params.id;

  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [theaterTick, setTheaterTick] = useState(0);
  const [queueStuck, setQueueStuck] = useState(false);
  const redirectedRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchAuditById(auditId);
      setAudit(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audit");
    } finally {
      setLoading(false);
    }
  }, [auditId]);

  const poll = useCallback(async () => {
    try {
      const data = await fetchAuditById(auditId);
      setAudit(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh audit");
    }
  }, [auditId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!audit) return;
    const terminal = ["completed", "failed", "cancelled"].includes(audit.status);
    if (terminal) return;

    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, 1200);
    return () => window.clearInterval(timer);
  }, [audit?.id, audit?.status, poll]);

  useEffect(() => {
    if (!audit) return;
    const terminal = ["completed", "failed", "cancelled"].includes(audit.status);
    if (terminal) return;
    const timer = window.setInterval(() => {
      setTheaterTick((n) => n + 1);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [audit?.id, audit?.status]);

  useEffect(() => {
    if (!audit) return;
    const waiting =
      (audit.status === "queued" || audit.status === "pending") && audit.progress <= 0;
    if (!waiting) {
      setQueueStuck(false);
      return;
    }
    const timer = window.setTimeout(() => setQueueStuck(true), 12_000);
    return () => window.clearTimeout(timer);
  }, [audit?.id, audit?.status, audit?.progress]);

  useEffect(() => {
    if (!audit) return;
    const target = auditDetailPath(audit.id);
    const almostDone =
      audit.status === "completed" ||
      audit.progress >= 92 ||
      audit.progress_stage === "finalizing" ||
      audit.progress_stage === "done";
    if (almostDone) router.prefetch(target);
  }, [audit, router]);

  useEffect(() => {
    if (!audit || audit.status !== "completed" || redirectedRef.current) return;
    redirectedRef.current = true;
    const target = auditDetailPath(audit.id);
    void fetchAuditById(audit.id);
    const frame = window.requestAnimationFrame(() => {
      router.replace(target);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [audit, router]);

  async function onRetry() {
    if (!audit) return;
    setRetrying(true);
    setError(null);
    try {
      const next = await retryAudit(audit.id);
      router.replace(auditProgressPath(next.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed");
      setRetrying(false);
    }
  }

  async function onCancel() {
    if (!audit) return;
    setCancelling(true);
    setError(null);
    try {
      const updated = await cancelAudit(audit.id);
      setAudit(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setCancelling(false);
    }
  }

  if (loading && !audit) {
    return (
      <AppShell title="Scan Progress" description="">
        <section className="app-lower-surface dash-in mx-auto max-w-2xl overflow-hidden p-6 dark:border-[#333338] dark:bg-[#171717] sm:p-8">
          <div className="h-6 w-40 animate-pulse rounded bg-[#e5e7eb] dark:bg-[#27272a]" />
          <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-[#f4f5f3] dark:bg-[#1c1c1f]" />
          <div className="mt-6 h-3 animate-pulse rounded-full bg-[#e5e7eb] dark:bg-[#27272a]" />
          <div className="mt-8 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-10 animate-pulse rounded-[10px] bg-[#f4f5f3] dark:bg-[#1c1c1f]"
              />
            ))}
          </div>
        </section>
      </AppShell>
    );
  }

  if (!audit) {
    return (
      <AppShell title="Scan Progress" description="">
        <section className="app-lower-surface dash-in max-w-2xl p-6 dark:border-[#333338] dark:bg-[#171717]">
          <p className="text-sm text-red-600 dark:text-red-300">{error ?? "Audit not found"}</p>
          <Button href={ROUTES.history} variant="secondary" className="mt-4">
            {toMainTitleCase("Back to history")}
          </Button>
        </section>
      </AppShell>
    );
  }

  const activeIndex = currentStageIndex(
    audit.status,
    audit.progress,
    audit.progress_stage,
  );
  const isDone = audit.status === "completed";
  const isFailed = audit.status === "failed" || audit.status === "cancelled";
  const isLive = !isDone && !isFailed;
  const theater = getScanTheaterCopy(audit.status, audit.progress, theaterTick);
  const domain =
    audit.website?.display_name ?? audit.website?.domain ?? "Storefront";
  const progress = Math.min(100, Math.max(0, audit.progress));

  return (
    <AppShell title="Scan Progress" description="">
      <section className="app-lower-surface dash-in mx-auto max-w-2xl overflow-hidden dark:border-[#333338] dark:bg-[#171717]">
        <div className="border-b border-[#e5e7eb] px-5 py-5 dark:border-[#333338] sm:px-8">
          <Link
            href={auditDetailPath(audit.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6b7280] transition-colors hover:text-[#111111] dark:text-[#d4d4d8] dark:hover:text-[#fafafa]"
          >
            <ArrowLeft className="h-4 w-4" {...lucideDefaults} />
            {toMainTitleCase("Back to report")}
          </Link>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-2xl">
                  {toMainTitleCase("Scan Progress")}
                </h1>
                <StatusBadge status={audit.status} />
              </div>
              <p className="mt-1 text-sm font-medium text-[#111111] dark:text-[#e4e4e7]">
                {domain}
              </p>
              {audit.website?.url ? (
                <p className="mt-0.5 truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                  {audit.website.url}
                </p>
              ) : null}
            </div>
            <div className="text-right">
              <p
                className={cn(
                  "text-4xl font-semibold tabular-nums tracking-tight",
                  isFailed
                    ? "text-red-600 dark:text-red-400"
                    : "text-[#111111] dark:text-[#fafafa]",
                )}
              >
                {progress}%
              </p>
              {isLive ? (
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#3f6212] dark:text-[#c4f542]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c4f542] opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c4f542]" />
                  </span>
                  Live
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="px-5 py-6 sm:px-8 sm:py-8">
          {queueStuck ? (
            <p className="mb-4 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
              Scan is still queued. Restart the API server, then use{" "}
              <strong>Retry scan</strong> below — local dev now runs scans in-process (no Celery worker
              required).
            </p>
          ) : null}
          <div className="scan-progress-live rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3]/50 p-4 dark:border-[#333338] dark:bg-[#141416] sm:p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542] dark:bg-[#c4f542] dark:text-[#0a0a0a]">
                {isLive ? (
                  <Radio className="h-5 w-5 animate-pulse" {...lucideDefaults} />
                ) : isDone ? (
                  <CheckCircle2 className="h-5 w-5" {...lucideDefaults} />
                ) : (
                  <XCircle className="h-5 w-5 text-red-400 dark:text-red-300" {...lucideDefaults} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#d4d4d8]">
                  {toMainTitleCase("Now checking")}
                </p>
                <h2
                  key={`${theater.headline}-${theaterTick}`}
                  className="mt-1 text-lg font-semibold leading-snug text-[#111111] transition-opacity duration-300 dark:text-[#fafafa] sm:text-xl"
                >
                  {toMainTitleCase(theater.headline)}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  {toMainTitleCase(theater.detail)}
                </p>
              </div>
            </div>

            <div className="scan-progress-track mt-5 h-2.5 overflow-hidden rounded-full bg-[#e5e7eb] dark:bg-[#27272a]">
              <div
                className={cn(
                  "scan-progress-fill h-full rounded-full transition-[width] duration-500",
                  isFailed ? "bg-red-500" : "bg-[#c4f542]",
                )}
                style={{ width: `${Math.max(progress, isLive && progress === 0 ? 6 : 0)}%` }}
              />
            </div>
          </div>

          <ol className="mt-8 space-y-0">
            {THEATER_STAGES.map((stage, index) => {
              const reached =
                !isFailed &&
                (isDone || (activeIndex >= 0 && index <= activeIndex));
              const current = isLive && index === activeIndex;
              const isLast = index === THEATER_STAGES.length - 1;
              return (
                <li key={stage.id} className="relative flex gap-3 pb-6 last:pb-0">
                  {!isLast ? (
                    <span
                      className={cn(
                        "absolute left-[15px] top-8 w-px",
                        reached ? "bg-[#c4f542]" : "bg-[#d4d4d8] dark:bg-[#3f3f46]",
                      )}
                      style={{ height: "calc(100% - 1.25rem)" }}
                      aria-hidden
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                      current &&
                        "scan-progress-step-current border-[#c4f542] bg-[#c4f542] text-[#0a0a0a]",
                      reached &&
                        !current &&
                        "border-[#c4f542] bg-[#c4f542] text-[#0a0a0a]",
                      !reached &&
                        "border-[#d4d4d8] bg-[#fafafa] text-[#9ca3af] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#a1a1aa]",
                    )}
                  >
                    {current ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#0a0a0a]" {...lucideDefaults} />
                    ) : reached ? (
                      <CheckCircle2 className="h-4 w-4 text-[#0a0a0a]" {...lucideDefaults} />
                    ) : (
                      <Circle className="h-3.5 w-3.5" {...lucideDefaults} />
                    )}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p
                      className={cn(
                        "text-sm",
                        current && "font-semibold text-[#111111] dark:text-[#c4f542]",
                        reached && !current && "font-medium text-[#111111] dark:text-[#fafafa]",
                        !reached && "text-[#9ca3af] dark:text-[#a1a1aa]",
                      )}
                    >
                      {toMainTitleCase(stage.label)}
                      {current ? (
                        <span className="ml-1 text-xs font-semibold text-[#3f6212] dark:text-[#d9f99d]">
                          — {toMainTitleCase("In progress")}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {isFailed && (
            <div className="mt-6 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-200">
              {audit.error_message ??
                "This scan stopped before finishing. You can retry from this page."}
            </div>
          )}

          {isDone && (
            <p className="mt-6 rounded-[10px] border border-[#c4f542]/40 bg-[#f4f5f3] px-4 py-3 text-sm font-medium text-[#111111] dark:border-[rgba(196,245,66,0.35)] dark:bg-[#1c1c1f] dark:text-[#fafafa]">
              {toMainTitleCase("Opening overview")}…
            </p>
          )}

          {isLive && (
            <p className="mt-6 text-xs leading-5 text-[#6b7280] dark:text-[#a1a1aa]">
              {toMainTitleCase("Live checklist pass")} ·{" "}
              {toMainTitleCase("Updates every few seconds")}.{" "}
              {toMainTitleCase("Progress follows real crawl and scoring work")}.
            </p>
          )}

          {error ? (
            <p className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</p>
          ) : null}

          <div className="mt-8 grid grid-cols-3 items-stretch gap-2 border-t border-[#e5e7eb] pt-6 dark:border-[#333338] sm:gap-3">
            {isDone && (
              <Button
                href={auditDetailPath(audit.id)}
                className="!h-11 !w-full !px-3"
              >
                {toMainTitleCase("View overview")}
              </Button>
            )}
            {isFailed && (
              <Button
                type="button"
                disabled={retrying}
                onClick={() => void onRetry()}
                className="!h-11 !w-full !px-3"
              >
                {retrying ? "Retrying…" : toMainTitleCase("Retry scan")}
              </Button>
            )}
            {isLive && (
              <Button
                type="button"
                variant="secondary"
                disabled={cancelling}
                onClick={() => void onCancel()}
                className="!h-11 !w-full !px-3"
              >
                {cancelling ? "Cancelling…" : toMainTitleCase("Cancel scan")}
              </Button>
            )}
            <Button href={ROUTES.history} variant="secondary" className="!h-11 !w-full !px-3">
              {toMainTitleCase("History")}
            </Button>
            <Button href={ROUTES.websites} variant="secondary" className="!h-11 !w-full !px-3">
              {toMainTitleCase("Websites")}
            </Button>
          </div>
        </div>
      </section>
    </AppShell>
  );
}