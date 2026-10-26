"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  auditDetailPath,
  auditProgressPath,
  cancelAudit,
  fetchAuditById,
  retryAudit,
  type Audit,
} from "@/api/audits";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { getScanTheaterCopy, THEATER_STAGES } from "@/lib/scanTheater";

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
    }, 2500);
    return () => window.clearInterval(timer);
  }, [audit?.id, audit?.status, poll]);

  // Rotate theater lines even when progress % is briefly stuck.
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
    if (!audit || audit.status !== "completed" || redirectedRef.current) return;
    redirectedRef.current = true;
    const timer = window.setTimeout(() => {
      router.push(auditDetailPath(audit.id));
    }, 1600);
    return () => window.clearTimeout(timer);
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
      <AppShell title="Scan progress" description="Loading audit status">
        <p className="text-sm text-[var(--muted)]">Loading...</p>
      </AppShell>
    );
  }

  if (!audit) {
    return (
      <AppShell title="Scan progress" description="Audit status">
        <p className="text-sm text-red-600">{error ?? "Audit not found"}</p>
        <Button href={ROUTES.history} variant="secondary" className="mt-4">
          Back to history
        </Button>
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
  const theater = getScanTheaterCopy(audit.status, audit.progress, theaterTick);

  return (
    <AppShell
      title="Scan progress"
      description={audit.website?.domain ?? "Store audit"}
    >
      <section className="mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-[var(--muted)]">Now checking</p>
            <h2
              key={`${theater.headline}-${theaterTick}`}
              className="mt-1 text-2xl font-semibold tracking-tight text-[var(--foreground)] transition-opacity duration-300"
            >
              {theater.headline}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{theater.detail}</p>
            <p className="mt-1 truncate text-xs text-[var(--muted)]">
              {audit.website?.url ?? "Store"}
            </p>
          </div>
          <p
            className={`shrink-0 text-3xl font-semibold tabular-nums ${
              isFailed ? "text-red-600" : "text-[var(--foreground)]"
            }`}
          >
            {audit.progress}%
          </p>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-[var(--surface)]">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${
              isFailed ? "bg-red-500" : "bg-[var(--primary)]"
            }`}
            style={{ width: `${Math.min(100, Math.max(0, audit.progress))}%` }}
          />
        </div>

        <ol className="mt-8 space-y-3">
          {THEATER_STAGES.map((stage, index) => {
            const reached =
              !isFailed &&
              (isDone || (activeIndex >= 0 && index <= activeIndex));
            const current = !isFailed && !isDone && index === activeIndex;
            return (
              <li key={stage.id} className="flex items-center gap-3 text-sm">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    reached
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                  }`}
                >
                  {reached && !current ? "✓" : index + 1}
                </span>
                <span
                  className={
                    current
                      ? "font-semibold text-[var(--foreground)]"
                      : reached
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted)]"
                  }
                >
                  {stage.label}
                  {current ? " — in progress" : null}
                </span>
              </li>
            );
          })}
        </ol>

        {isFailed && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {audit.error_message ??
              "This scan stopped before finishing. You can retry from this page."}
          </div>
        )}

        {isDone && (
          <p className="mt-6 text-sm font-medium text-[#111111]">Opening overview…</p>
        )}

        {!isDone && !isFailed && (
          <p className="mt-6 text-xs text-[var(--muted)]">
            Live checklist pass · updates every few seconds. Progress follows
            real crawl + scoring work.
          </p>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-8 flex flex-wrap gap-3">
          {isDone && (
            <Button href={auditDetailPath(audit.id)}>View overview</Button>
          )}
          {isFailed && (
            <Button
              type="button"
              disabled={retrying}
              onClick={() => void onRetry()}
            >
              {retrying ? "Retrying..." : "Retry scan"}
            </Button>
          )}
          {!isDone && !isFailed && (
            <Button
              type="button"
              variant="secondary"
              disabled={cancelling}
              onClick={() => void onCancel()}
            >
              {cancelling ? "Cancelling..." : "Cancel scan"}
            </Button>
          )}
          <Button href={ROUTES.history} variant="secondary">
            History
          </Button>
          <Link
            href={ROUTES.websites}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-medium hover:bg-[var(--surface)]"
          >
            Websites
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
