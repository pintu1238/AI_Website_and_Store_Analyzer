"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  ExternalLink,
  FileText,
  Layers,
  RotateCw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";

import {
  auditCategoryPath,
  auditPagesPath,
  auditProgressPath,
  fetchAuditById,
  fetchAuditFindings,
  fetchAuditPages,
  fetchAuditRecommendations,
  fetchHomeScreenshotObjectUrl,
  retryAudit,
  type Audit,
  type AuditFinding,
  type RecommendationsResponse,
} from "@/api/audits";
import { websiteDetailPath } from "@/api/websites";
import { ImpactLevelBadge } from "@/components/audit/FindingMetaBadges";
import { AnnotatedScreenshot } from "@/components/audit/AnnotatedScreenshot";
import { HealthRing } from "@/components/dashboard/HealthRing";
import { FindingActions } from "@/components/examples/FindingActions";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AUDIT_CATEGORIES } from "@/constants/report";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { categoryBarTone } from "@/lib/categoryBarTone";
import { impactRowSurface, recommendationRowSurface } from "@/lib/impactLevelStyles";
import { toHeadingCase } from "@/lib/headingCase";
import { missingCodesFromFindings } from "@/lib/screenshotAnnotations";
import { cn } from "@/lib/utils";

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return n <= 10 ? Math.round(n * 10) : Math.round(n);
}

function checklistCodeFromFinding(finding: AuditFinding): string | null {
  const code = (finding.code ?? "").trim();
  if (!code) return null;
  if (code.startsWith("missing_")) return code.slice("missing_".length);
  return code;
}

const TOP_FINDINGS_LIMIT = 5;

const SEVERITY_RANK: Record<string, number> = {
  critical: 0,
  high: 0,
  medium: 1,
  low: 2,
  info: 3,
};

function compareFindingsByImpact(a: AuditFinding, b: AuditFinding) {
  const ra = SEVERITY_RANK[a.severity?.toLowerCase() ?? ""] ?? 9;
  const rb = SEVERITY_RANK[b.severity?.toLowerCase() ?? ""] ?? 9;
  if (ra !== rb) return ra - rb;
  return a.title.localeCompare(b.title);
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function HeroStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className={cn("app-hero-stat", accent && "border-[#c4f542]/40 bg-[#c4f542]/10")}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ca3af]">
        {toHeadingCase(label)}
      </p>
      <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">{value}</p>
    </div>
  );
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
  const [openFindings, setOpenFindings] = useState<Record<string, boolean>>({});
  const [openRecommendations, setOpenRecommendations] = useState<Record<string, boolean>>({});
  const [auditFindings, setAuditFindings] = useState<AuditFinding[]>([]);

  const findingsTotalCount = useMemo(() => {
    if (auditFindings.length > 0) return auditFindings.length;
    return audit?.findings_preview?.length ?? 0;
  }, [auditFindings.length, audit?.findings_preview]);

  const topFindingsRows = useMemo(() => {
    const source =
      auditFindings.length > 0 ? auditFindings : (audit?.findings_preview ?? []);
    return [...source].sort(compareFindingsByImpact).slice(0, TOP_FINDINGS_LIMIT);
  }, [auditFindings, audit?.findings_preview]);

  const recommendationRows = useMemo(() => {
    const items = recommendations?.items ?? [];
    const topCodes = new Set(
      topFindingsRows
        .map((finding) => checklistCodeFromFinding(finding))
        .filter((code): code is string => Boolean(code)),
    );
    return items.filter(
      (item) => !item.checklist_code || !topCodes.has(item.checklist_code),
    );
  }, [recommendations?.items, topFindingsRows]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditById(auditId);
      if (
        data.status === "queued" ||
        data.status === "pending" ||
        data.status === "running"
      ) {
        router.replace(auditProgressPath(data.id));
        return;
      }
      setAudit(data);
      if (data.status === "completed") {
        setMissingCodes(missingCodesFromFindings(data.findings_preview ?? []));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit not found");
    } finally {
      setLoading(false);
    }
  }, [auditId, router]);

  useEffect(() => {
    if (!audit || audit.status !== "completed") return;

    let cancelled = false;

    void (async () => {
      try {
        const [findingsRes, pagesRes, tips] = await Promise.all([
          fetchAuditFindings(audit.id).catch(() => null),
          fetchAuditPages(audit.id).catch(() => ({ items: [], total: 0 })),
          fetchAuditRecommendations(audit.id).catch(() => null),
        ]);

        if (cancelled) return;

        if (findingsRes?.items?.length) {
          setAuditFindings(findingsRes.items);
        }

        // Prefer pages metadata when present; still try endpoint if list omits paths.
        const shot = await fetchHomeScreenshotObjectUrl(audit.id, {
          skipUnlessKnown: false,
          pages: pagesRes.items,
        });

        if (cancelled) {
          if (shot) URL.revokeObjectURL(shot);
          return;
        }

        const fromFindings = findingsRes
          ? missingCodesFromFindings(findingsRes.items)
          : [];
        const fromPreview = missingCodesFromFindings(audit.findings_preview ?? []);
        if (fromFindings.length > 0) {
          setMissingCodes(fromFindings);
        } else if (fromPreview.length > 0) {
          setMissingCodes(fromPreview);
        }

        setScreenshotUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return shot;
        });
        setRecommendations(tips);
      } catch {
        /* extras are optional; overview already rendered */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [audit?.id, audit?.status]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    return () => {
      setScreenshotUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [auditId]);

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
      <AppShell title="Audit report" description="Loading checklist results">
        <div className="mb-6 h-44 animate-pulse rounded-[2rem] bg-[#111111]/10" />
        <h4 className="mb-4 h-4 w-48 animate-pulse rounded bg-[#e5e7eb]" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-[1.35rem] bg-[#f4f5f3]"
            />
          ))}
        </div>
      </AppShell>
    );
  }

  if (!audit) {
    return (
      <AppShell title="Audit report" description="Report unavailable">
        <div className="rounded-2xl border border-red-200 bg-red-50 py-4 text-sm text-red-700">
          {error ?? "Audit not found"}
        </div>
        <Button href={ROUTES.history} variant="secondary" className="mt-4">
          {toHeadingCase("Back to history")}
        </Button>
      </AppShell>
    );
  }

  const isFailed = audit.status === "failed" || audit.status === "cancelled";
  const isCompleted = audit.status === "completed";
  const strengths = audit.strengths ?? [];
  const weaknesses = audit.weaknesses ?? [];
  const categoryScores = audit.category_scores ?? {};
  const overall = score100(audit.overall_score);
  const displayName =
    audit.website?.display_name ?? audit.website?.domain ?? "Storefront";
  const domain = audit.website?.domain ?? "Website";

  return (
    <AppShell
      title={toHeadingCase("Audit report")}
      description={domain}
    >
      <div className="space-y-6">
        <section
          className="app-hero-dark dash-in overflow-hidden px-5 py-8 sm:px-6 sm:py-10 lg:px-8"
          data-motion-manual
        >
          <div className="app-hero-dark__orb -left-12 top-0 h-48 w-48 bg-[#c4f542]/18" aria-hidden />
          <div className="app-hero-dark__orb -right-8 bottom-0 h-40 w-40 bg-white/10" aria-hidden />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c8d4b8]">
                <Sparkles className="h-3.5 w-3.5 text-[#c4f542]" {...lucideDefaults} />
                {toHeadingCase("Conversion checklist")}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{displayName}</h1>
                <StatusBadge status={audit.status} />
              </div>
              {audit.website?.url ? (
                <a
                  href={audit.website.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex max-w-full items-center gap-1.5 truncate text-sm text-[#c4f542] hover:underline"
                >
                  {audit.website.url}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
                </a>
              ) : null}
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#c8d4b8]">
                {audit.summary ??
                  (isCompleted
                    ? `Full-store pass across ${CHECKLIST_TOTAL_POINTS} checklist points in four Shopify groups.`
                    : isFailed
                      ? "This run stopped before scores were saved."
                      : "Scores appear when the crawl finishes.")}
              </p>
              <p className="mt-2 text-xs text-[#9ca3af]">
                {audit.started_at
                  ? `Started ${formatWhen(audit.started_at)}`
                  : `Created ${formatWhen(audit.created_at)}`}
                {audit.finished_at ? ` · Finished ${formatWhen(audit.finished_at)}` : null}
                {audit.formula_version ? ` · ${audit.formula_version}` : null}
              </p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <HealthRing
                value={overall}
                size={148}
                label="Score"
                onDark
              />
            </div>
          </div>

          <div className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <HeroStat
              label="Checklist"
              value={`${CHECKLIST_TOTAL_POINTS} pts`}
              accent
            />
            <HeroStat
              label="Pages crawled"
              value={String(audit.pages_fetched ?? audit.pages_count ?? 0)}
            />
            <HeroStat
              label="Findings"
              value={String(findingsTotalCount)}
            />
            <HeroStat
              label="Groups scored"
              value={`${Object.keys(categoryScores).length}/4`}
              accent={isCompleted}
            />
          </div>

          <div className="relative mt-6 flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={rescanning}
              onClick={() => void onRescan()}
              className="bg-[#c4f542] text-[#111111] hover:bg-[#b8eb38]"
            >
              <RotateCw className={cn("mr-1.5 h-4 w-4", rescanning && "animate-spin")} {...lucideDefaults} />
              {rescanning ? "Starting…" : toHeadingCase("Run new scan")}
            </Button>
            <Button href={auditPagesPath(audit.id)} variant="secondary" size="md" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
              {toHeadingCase("Crawled pages")}
            </Button>
            <Button href={auditProgressPath(audit.id)} variant="secondary" size="md" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
              {toHeadingCase("Progress")}
            </Button>
            {audit.website_id ? (
              <Button
                href={websiteDetailPath(audit.website_id)}
                variant="secondary"
                size="md"
                className="border-white/20 bg-white/10 text-white hover:bg-white/15"
              >
                {toHeadingCase("Store profile")}
              </Button>
            ) : null}
            <Button href={ROUTES.history} variant="secondary" size="md" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
              {toHeadingCase("History")}
            </Button>
          </div>
        </section>

        {isFailed && (
          <section className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 sm:px-6">
            {audit.error_code ? (
              <span className="font-semibold">{audit.error_code}: </span>
            ) : null}
            {audit.error_message ?? "This audit did not complete successfully."}
          </section>
        )}

        {isCompleted && audit.error_message?.startsWith("completed_with_warnings") ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 sm:px-6">
            {audit.error_message.includes("low_shopify_confidence")
              ? "This URL may not be a Shopify store — checklist results can be weaker. "
              : null}
            {audit.error_message.includes("no_product_page")
              ? "No product page was crawled — PDP checklist points may show as missing. "
              : null}
            <span className="text-amber-800/90">{audit.error_message}</span>
          </section>
        ) : null}

        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : null}

        {isCompleted ? (
          <AnnotatedScreenshot
            title={toHeadingCase("Annotated homepage")}
            missingCodes={missingCodes}
            imageUrl={screenshotUrl}
            storeLabel={audit.website?.domain ?? "Homepage frame"}
          />
        ) : null}

        <section className="app-lower-surface dash-in p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] pb-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]">
                <Layers className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#111111]">
                  {toHeadingCase("Checklist groups")}
                </h2>
                <p className="text-xs text-[#6b7280]">
                  Equal-weight score · present / {CHECKLIST_TOTAL_POINTS} × 100
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {AUDIT_CATEGORIES.map((category) => {
              const score = categoryScores[category.key];
              const hasScore = typeof score === "number";
              const preview = AUDIT_CATEGORY_PREVIEWS.find(
                (item) => item.key === category.key,
              );
              const barValue = hasScore ? Math.min(Math.round(score), 100) : 0;
              return (
                <article
                  key={category.key}
                  className="dash-card rounded-[1.25rem] border border-[#e5e7eb] bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {toHeadingCase(category.label)}
                      </p>
                      {preview ? (
                        <p className="mt-1 text-xs leading-5 text-[#6b7280]">
                          {preview.description}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 rounded-full bg-[#f4f5f3] px-2.5 py-0.5 text-[10px] font-semibold text-[#6b7280]">
                      {preview?.weight ?? "—"}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <p className="text-3xl font-semibold tabular-nums text-[#111111]">
                      {hasScore ? Math.round(score) : "—"}
                    </p>
                    <span className="text-xs text-[#6b7280]">
                      {hasScore ? toHeadingCase("Scored") : toHeadingCase("Pending")}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef6c4]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-[width] duration-700",
                        categoryBarTone(category.key, barValue),
                      )}
                      style={{ width: hasScore ? `${barValue}%` : "0%" }}
                    />
                  </div>
                  {hasScore ? (
                    <Link
                      href={auditCategoryPath(audit.id, category.key)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#111111] px-3 py-2 text-xs font-semibold text-[#f4f5f3] transition-opacity hover:opacity-90"
                    >
                      {toHeadingCase(`Open ${category.label}`)}
                      <ArrowUpRight className="h-3.5 w-3.5" {...lucideDefaults} />
                    </Link>
                  ) : (
                    <span className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-dashed border-[#e5e7eb] px-3 py-2 text-xs font-medium text-[#6b7280]">
                      {toHeadingCase("Checklist pending")}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <article className="app-lower-surface dash-in p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ThumbsUp className="h-4 w-4 text-[#c4f542]" {...lucideDefaults} />
              <h3 className="text-sm font-semibold text-[#111111]">
                {toHeadingCase("Strengths")}
              </h3>
            </div>
            {strengths.length === 0 ? (
              <p className="mt-3 text-sm text-[#6b7280]">
                Strengths populate when checklist modules finish scoring.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {strengths.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/60 px-3 py-2.5 text-sm text-[#111111]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </article>
          <article className="app-lower-surface dash-in p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ThumbsDown className="h-4 w-4 text-[#f59e0b]" {...lucideDefaults} />
              <h3 className="text-sm font-semibold text-[#111111]">
                {toHeadingCase("Gaps to fix")}
              </h3>
            </div>
            {weaknesses.length === 0 ? (
              <p className="mt-3 text-sm text-[#6b7280]">
                Weaknesses populate from missing checklist points.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {weaknesses.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2.5 text-sm text-[#111111]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </section>

        <section className="app-lower-surface dash-in p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#111111]" {...lucideDefaults} />
              <h3 className="text-sm font-semibold text-[#111111]">
                {toHeadingCase("Top findings")}
              </h3>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#6b7280] sm:text-right">
              Crawl facts — top {TOP_FINDINGS_LIMIT} by severity (not implementation tips)
            </p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#6b7280]">
            What the engines recorded as missing on this audit. Titles use checklist wording; expand
            for detail and Example mocks.
          </p>
          {topFindingsRows.length === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280]">No findings recorded for this audit.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {topFindingsRows.map((finding) => {
                const checklistCode = checklistCodeFromFinding(finding);
                const open = Boolean(openFindings[finding.id]);
                return (
                  <li
                    key={finding.id}
                    className={cn(
                      "rounded-2xl px-4 py-3.5 shadow-sm shadow-[#111111]/[0.04] sm:px-5",
                      impactRowSurface(finding.severity),
                    )}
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
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] shadow-sm">
                              {checklistCode}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[15px] font-semibold leading-snug text-[#111111]">
                          {finding.title}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/10 bg-white text-lg leading-none text-[#6b7280] shadow-sm transition-transform",
                          open && "rotate-90",
                        )}
                      >
                        ›
                      </span>
                    </button>
                    {open ? (
                      <div className="mt-3 flex items-start gap-3 border-t border-[#111111]/10 pt-3">
                        {finding.detail ? (
                          <p className="min-w-0 flex-1 text-[15px] font-normal leading-7 text-[#6b7280]">
                            {finding.detail}
                          </p>
                        ) : (
                          <span className="min-w-0 flex-1" aria-hidden />
                        )}
                        <FindingActions
                          code={checklistCode ?? finding.code}
                          className="shrink-0"
                        />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
          {findingsTotalCount > TOP_FINDINGS_LIMIT ? (
            <p className="mt-3 text-xs leading-relaxed text-[#6b7280]">
              Showing {TOP_FINDINGS_LIMIT} of {findingsTotalCount} findings. Extra checklist gaps
              get fix guides in Recommendations when they are not covered above.
            </p>
          ) : null}
        </section>

        <section className="app-lower-surface dash-in p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#111111]" {...lucideDefaults} />
            <h3 className="text-sm font-semibold text-[#111111]">
              {toHeadingCase("Recommendations")}
            </h3>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-[#6b7280]">
            Explain-only guidance — official checklist scores stay deterministic.
          </p>
          {recommendationRows.length === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280]">
              {recommendations?.items?.length
                ? "Every guided tip matches a code already in Top findings — expand those rows for Examples, or open checklist groups above."
                : "No recommendations yet for this audit."}
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recommendationRows.map((item, index) => {
                const rowKey = `${item.checklist_code ?? "tip"}-${index}`;
                const impact = item.priority ?? "medium";
                const open = Boolean(openRecommendations[rowKey]);
                return (
                  <li
                    key={rowKey}
                    className={cn(
                      "rounded-2xl px-4 py-3.5 shadow-sm shadow-[#111111]/[0.04] sm:px-5",
                      recommendationRowSurface(),
                    )}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() =>
                        setOpenRecommendations((prev) => ({
                          ...prev,
                          [rowKey]: !prev[rowKey],
                        }))
                      }
                      className="flex w-full cursor-pointer items-center gap-3 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={impact} surface="tinted" />
                          {item.checklist_code ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] shadow-sm">
                              {item.checklist_code}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-[15px] font-semibold leading-snug text-[#111111]">
                          {item.title}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/10 bg-white text-lg leading-none text-[#6b7280] shadow-sm transition-transform",
                          open && "rotate-90",
                        )}
                      >
                        ›
                      </span>
                    </button>
                    {open ? (
                      <div className="mt-3 flex items-start gap-3 border-t border-[#111111]/10 pt-3">
                        {item.detail ? (
                          <p className="min-w-0 flex-1 text-[15px] font-normal leading-7 text-[#6b7280]">
                            {item.detail}
                          </p>
                        ) : (
                          <span className="min-w-0 flex-1" aria-hidden />
                        )}
                        <FindingActions
                          code={item.checklist_code}
                          className="shrink-0"
                        />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}