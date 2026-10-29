"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  auditCategoryPath,
  auditPagesPath,
  auditProgressPath,
  fetchAuditById,
  fetchAuditFindings,
  fetchAuditRecommendations,
  fetchHomeScreenshotObjectUrl,
  retryAudit,
  type Audit,
  type RecommendationsResponse,
} from "@/api/audits";
import { websiteDetailPath } from "@/api/websites";
import { AnnotatedScreenshot } from "@/components/audit/AnnotatedScreenshot";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AUDIT_CATEGORIES } from "@/constants/report";
import {
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
} from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { missingCodesFromFindings } from "@/lib/screenshotAnnotations";

const CHECKLIST_CODE_GROUP = Object.fromEntries(
  CHECKLIST_POINTS.map((point) => [point.code, point.group]),
) as Record<string, string>;

const GROUP_LABELS: Record<string, string> = {
  urgency: "Urgency",
  trust: "Trust",
  pdp: "Product page",
  cart: "Site & cart",
};

function recommendationCategory(code?: string | null): string {
  if (!code) return "General";
  const group = CHECKLIST_CODE_GROUP[code];
  return group ? GROUP_LABELS[group] ?? group : "General";
}

function priorityPillClass(priority?: string | null): string {
  const p = (priority || "medium").toLowerCase();
  if (p === "high") {
    return "bg-[#fde8e8] text-[var(--danger)]";
  }
  if (p === "low") {
    return "bg-[var(--lime-muted)] text-[var(--olive-deep)]";
  }
  return "bg-[#fff4e0] text-[var(--accent)]";
}

function priorityLabel(priority?: string | null): string {
  const p = (priority || "medium").toLowerCase();
  if (p === "high") return "High Priority";
  if (p === "low") return "Low Priority";
  return "Medium Priority";
}

export default function AuditOverviewClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const auditId = params.id;

  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rescanning, setRescanning] = useState(false);
  const [missingCodes, setMissingCodes] = useState<string[]>([]);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [recommendations, setRecommendations] =
    useState<RecommendationsResponse | null>(null);
  const [openTips, setOpenTips] = useState<Record<string, boolean>>({});
  const [openFindings, setOpenFindings] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditById(auditId);
      setAudit(data);
      if (
        data.status === "queued" ||
        data.status === "pending" ||
        data.status === "running"
      ) {
        router.replace(auditProgressPath(data.id));
        return;
      }
      if (data.status === "completed") {
        const [findingsRes, shot, tips] = await Promise.all([
          fetchAuditFindings(data.id).catch(() => null),
          fetchHomeScreenshotObjectUrl(data.id),
          fetchAuditRecommendations(data.id).catch(() => null),
        ]);
        const fromFindings = findingsRes
          ? missingCodesFromFindings(findingsRes.items)
          : [];
        const fromPreview = missingCodesFromFindings(
          data.findings_preview ?? [],
        );
        setMissingCodes(
          fromFindings.length > 0 ? fromFindings : fromPreview,
        );
        setScreenshotUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return shot;
        });
        setRecommendations(tips);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit not found");
    } finally {
      setLoading(false);
    }
  }, [auditId, router]);

  useEffect(() => {
    void load();
    return () => {
      setScreenshotUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [load]);

  async function onRescan() {
    if (!audit) return;
    setRescanning(true);
    setError(null);
    try {
      const next = await retryAudit(audit.id);
      router.push(auditProgressPath(next.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start rescan");
      setRescanning(false);
    }
  }

  if (loading) {
    return (
      <AppShell title="Audit overview" description="Loading report">
        <p className="text-sm text-[var(--muted)]">Loading...</p>
      </AppShell>
    );
  }

  if (!audit) {
    return (
      <AppShell title="Audit overview" description="Report">
        <p className="text-sm text-red-600">{error ?? "Audit not found"}</p>
        <Button href={ROUTES.history} variant="secondary" className="mt-4">
          Back to history
        </Button>
      </AppShell>
    );
  }

  const isFailed = audit.status === "failed" || audit.status === "cancelled";
  const isCompleted = audit.status === "completed";
  const strengths = audit.strengths ?? [];
  const weaknesses = audit.weaknesses ?? [];
  const categoryScores = audit.category_scores ?? {};
  const findingsPreview = audit.findings_preview ?? [];

  return (
    <AppShell
      title="Store audit overview"
      description={audit.website?.domain ?? "Shopify conversion checklist"}
    >
      <div className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]">
          <div className="border-b border-[var(--border)] bg-gradient-to-r from-[var(--primary-soft)] to-transparent px-6 py-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={audit.status} />
                  <span className="text-xs text-[var(--muted)]">
                    Formula {audit.formula_version}
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                  {audit.website?.display_name ??
                    audit.website?.domain ??
                    "Website"}
                </h2>
                <a
                  href={audit.website?.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-sm text-[var(--primary)] hover:underline"
                >
                  {audit.website?.url}
                </a>
                <p className="mt-3 text-xs text-[var(--muted)]">
                  Started{" "}
                  {audit.started_at
                    ? new Date(audit.started_at).toLocaleString()
                    : new Date(audit.created_at).toLocaleString()}
                  {audit.finished_at
                    ? ` · Finished ${new Date(audit.finished_at).toLocaleString()}`
                    : null}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]/80 px-6 py-4 text-center backdrop-blur-sm">
                <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                  Overall score
                </p>
                <p className="mt-1 text-4xl font-semibold tabular-nums text-[var(--foreground)]">
                  {audit.overall_score != null
                    ? Number(audit.overall_score).toFixed(1)
                    : "—"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {isCompleted && audit.overall_score != null
                    ? `Checklist score · ${CHECKLIST_TOTAL_POINTS} equal-weight points`
                    : isCompleted
                      ? "No checklist scores yet"
                      : isFailed
                        ? "Scan did not finish"
                        : "In progress"}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 px-6 py-5">
            {audit.summary ? (
              <p className="text-sm text-[var(--foreground)]">{audit.summary}</p>
            ) : (
              <p className="text-sm text-[var(--muted)]">
                Summary appears after the Shopify conversion checklist engines
                finish.
              </p>
            )}

            {isFailed && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {audit.error_code ? (
                  <span className="font-medium">{audit.error_code}: </span>
                ) : null}
                {audit.error_message ??
                  "This audit did not complete successfully."}
              </p>
            )}

            {isCompleted && audit.error_message?.startsWith("completed_with_warnings") ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {audit.error_message.includes("low_shopify_confidence")
                  ? "This URL may not be a Shopify store — checklist results can be weaker. "
                  : null}
                {audit.error_message.includes("no_product_page")
                  ? "No product page was crawled — PDP checklist points may show as missing. "
                  : null}
                <span className="text-amber-800/90">{audit.error_message}</span>
              </p>
            ) : null}

            <p className="text-sm text-[var(--muted)]">
              Pages crawled:{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {audit.pages_fetched ?? 0}
              </span>
              {audit.pages_count != null && audit.pages_count !== audit.pages_fetched
                ? ` / ${audit.pages_count} recorded`
                : null}
            </p>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled={rescanning}
                onClick={() => void onRescan()}
              >
                {rescanning ? "Starting..." : "Run new scan"}
              </Button>
              <Button href={auditPagesPath(audit.id)} variant="secondary">
                View crawled pages
              </Button>
              <Button href={auditProgressPath(audit.id)} variant="secondary">
                Progress view
              </Button>
              {audit.website_id ? (
                <Button
                  href={websiteDetailPath(audit.website_id)}
                  variant="secondary"
                >
                  Website
                </Button>
              ) : null}
              <Button href={ROUTES.history} variant="secondary">
                History
              </Button>
            </div>
          </div>
        </section>

        {isCompleted ? (
          <AnnotatedScreenshot
            title="Annotated homepage"
            missingCodes={missingCodes}
            imageUrl={screenshotUrl}
            storeLabel={audit.website?.domain ?? "Homepage frame"}
          />
        ) : null}

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                Checklist groups
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Four Shopify groups from this crawl. Overall = present /
                {CHECKLIST_TOTAL_POINTS} × 100 ({audit.formula_version}).
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {AUDIT_CATEGORIES.map((category) => {
              const score = categoryScores[category.key];
              const hasScore = score != null;
              const preview = AUDIT_CATEGORY_PREVIEWS.find(
                (item) => item.key === category.key,
              );
              return (
                <div
                  key={category.key}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {category.label}
                    </p>
                    <span className="text-xs text-[var(--muted)]">
                      {preview?.weight ?? ""}
                      {hasScore ? " · Scored" : " · Pending"}
                    </span>
                  </div>
                  {preview ? (
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {preview.description}
                    </p>
                  ) : null}
                  <p
                    className={`mt-3 text-3xl font-semibold tabular-nums ${
                      hasScore
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    {hasScore ? Number(score).toFixed(0) : "—"}
                  </p>
                  {hasScore ? (
                    <Button
                      href={auditCategoryPath(audit.id, category.key)}
                      variant="primary"
                      size="sm"
                      className="mt-4 w-full gap-2"
                    >
                      Explore {category.label}
                      <span aria-hidden="true">→</span>
                    </Button>
                  ) : (
                    <span className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-full border border-dashed border-[var(--border)] text-xs font-medium text-[var(--muted)]">
                      Checklist pending
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Strengths
            </h3>
            {strengths.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted)]">
                No strengths yet. Scoring modules will populate this list.
              </p>
            ) : (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--foreground)]">
                {strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Weaknesses
            </h3>
            {weaknesses.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted)]">
                No weaknesses yet. Scoring modules will populate this list.
              </p>
            ) : (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--foreground)]">
                {weaknesses.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Recommendations
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Explain-only guidance. Official checklist scores stay deterministic.
          </p>
          {!recommendations || recommendations.items.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--muted)]">
              No recommendations yet for this audit.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recommendations.items.map((item, index) => {
                const tipKey = `${item.checklist_code ?? "tip"}-${index}`;
                const open = Boolean(openTips[tipKey]);
                return (
                  <li
                    key={tipKey}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() =>
                        setOpenTips((prev) => ({
                          ...prev,
                          [tipKey]: !prev[tipKey],
                        }))
                      }
                      className="flex w-full cursor-pointer items-center gap-3 text-left"
                    >
                      <p className="min-w-0 flex-1 text-sm font-medium text-[var(--foreground)]">
                        {item.title}
                      </p>
                      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                        <span className="text-xs text-[var(--muted)]">
                          {recommendationCategory(item.checklist_code)}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityPillClass(item.priority)}`}
                        >
                          {priorityLabel(item.priority)}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-8 w-8 items-center justify-center text-xl leading-none text-[var(--foreground)] transition-transform ${open ? "rotate-90" : ""}`}
                        >
                          ›
                        </span>
                      </div>
                    </button>
                    {open && item.detail ? (
                      <p className="mt-3 border-t border-[var(--border)] pt-3 text-sm leading-relaxed text-[var(--muted)]">
                        {item.detail}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Top findings
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Highest-priority missing conversion checklist points from this scan.
          </p>
          {findingsPreview.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--muted)]">
              No findings recorded for this audit.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {findingsPreview.map((finding) => {
                const open = Boolean(openFindings[finding.id]);
                const categoryLabel =
                  GROUP_LABELS[finding.category] ??
                  AUDIT_CATEGORIES.find((c) => c.key === finding.category)
                    ?.label ??
                  finding.category;
                return (
                  <li
                    key={finding.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() =>
                        setOpenFindings((prev) => ({
                          ...prev,
                          [finding.id]: !prev[finding.id],
                        }))
                      }
                      className="flex w-full cursor-pointer items-center gap-3 text-left"
                    >
                      <p className="min-w-0 flex-1 text-sm font-medium text-[var(--foreground)]">
                        {finding.title}
                      </p>
                      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                        <span className="text-xs text-[var(--muted)]">
                          {categoryLabel}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityPillClass(finding.severity)}`}
                        >
                          {priorityLabel(finding.severity)}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-8 w-8 items-center justify-center text-xl leading-none text-[var(--foreground)] transition-transform ${open ? "rotate-90" : ""}`}
                        >
                          ›
                        </span>
                      </div>
                    </button>
                    {open && finding.detail ? (
                      <p className="mt-3 border-t border-[var(--border)] pt-3 text-sm leading-relaxed text-[var(--muted)]">
                        {finding.detail}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Group checklists
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Open a group for ✅/❌ checklist rows and missing findings.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {AUDIT_CATEGORIES.map((category) => {
              const scored = categoryScores[category.key] != null;
              return scored ? (
                <Button
                  key={category.key}
                  href={auditCategoryPath(audit.id, category.key)}
                  variant="secondary"
                  size="sm"
                  className="gap-1.5"
                >
                  {category.label}
                  <span aria-hidden="true">→</span>
                </Button>
              ) : (
                <span
                  key={category.key}
                  className="inline-flex h-9 items-center rounded-full border border-dashed border-[var(--border)] px-4 text-sm text-[var(--muted)]"
                >
                  {category.label}
                </span>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
