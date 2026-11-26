"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Check,
  ClipboardList,
  ExternalLink,
  FileSearch,
  FileText,
  Globe2,
  LayoutGrid,
  Layers,
  List,
  Minus,
  RotateCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import {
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
import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { AppSummaryStat } from "@/components/app/AppSummaryStat";
import { HealthRing } from "@/components/dashboard/HealthRing";
import { FindingActions } from "@/components/examples/FindingActions";
import {
  ReportShell,
  useReportChrome,
  useSendAdminToAdminReport,
} from "@/components/audit/reportChrome";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AUDIT_CATEGORIES } from "@/constants/report";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { impactAccent } from "@/lib/impactLevelStyles";
import { usePersistedItemViewMode } from "@/hooks/usePersistedItemViewMode";
import { toHeadingCase } from "@/lib/headingCase";
import { faceForScore, themeForScore } from "@/lib/scoreBandTheme";
import { missingCodesFromFindings } from "@/lib/screenshotAnnotations";
import { useTheme } from "@/context/ThemeContext";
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


const THUMB_OUTLINE = "#3f6212";

const CATEGORY_CORNER: Record<string, { light: string; dark: string }> = {
  sale_urgency: {
    light: "/images/checklist-groups/sale-urgency-corner-light.jpg",
    dark: "/images/checklist-groups/sale-urgency-corner.jpg",
  },
  stock_pressure: {
    light: "/images/checklist-groups/stock-pressure-corner-light.jpg",
    dark: "/images/checklist-groups/stock-pressure-corner.jpg",
  },
  buy_bar: {
    light: "/images/checklist-groups/buy-bar-corner-light.jpg",
    dark: "/images/checklist-groups/buy-bar-sticky.jpg",
  },
  social_proof: {
    light: "/images/checklist-groups/social-proof-corner-light.svg",
    dark: "/images/checklist-groups/social-proof-corner.svg",
  },
  brand_trust: {
    light: "/images/checklist-groups/brand-trust-corner-light.svg",
    dark: "/images/checklist-groups/brand-trust-corner.svg",
  },
  product_clarity: {
    light: "/images/checklist-groups/product-clarity-corner-light.svg",
    dark: "/images/checklist-groups/product-clarity-corner.svg",
  },
  product_education: {
    light: "/images/checklist-groups/product-education-corner-light.svg",
    dark: "/images/checklist-groups/product-education-corner.svg",
  },
  discovery: {
    light: "/images/checklist-groups/discovery-corner-light.svg",
    dark: "/images/checklist-groups/discovery-corner.svg",
  },
  checkout_ease: {
    light: "/images/checklist-groups/checkout-ease-corner-light.jpg",
    dark: "/images/checklist-groups/checkout-ease-corner.jpg",
  },
};


const auditCard =
  "rounded-[10px] border border-[#e8ebe4] bg-white text-[#111111] dark:border-[#e5e7eb] dark:bg-white";

const auditListRow =
  "rounded-[10px] border border-[#e8ebe4] bg-white text-[#111111] dark:border-[#e5e7eb] dark:bg-white";

/** Thin lime outline + glow on hover (findings, recommendations, empty copy). */
const auditOutlineRow = cn("audit-outline-hover group relative overflow-hidden", auditListRow);
const auditOutlineCard = cn(
  "audit-outline-hover checklist-card group relative flex h-full flex-col overflow-hidden",
  auditCard,
);
const auditOutlineMessage =
  "audit-outline-hover audit-outline-surface rounded-[10px] border border-[#e8ebe4] bg-[#fafaf8] px-4 py-3 dark:border-[#2f2f35] dark:bg-[#141416]";

const TOP_FINDINGS_LIMIT = 5;
const RECOMMENDATIONS_DISPLAY_LIMIT = 4;

const LEGACY_GROUP_MAP: Record<string, readonly string[]> = {
  urgency: ["sale_urgency", "stock_pressure", "buy_bar"],
  trust: ["social_proof", "brand_trust"],
  pdp: ["product_clarity", "product_education"],
  cart: ["discovery", "checkout_ease"],
};

function expandCategoryScores(
  raw: Record<string, number | null> | null | undefined,
): Record<string, number | null> {
  const source = raw ?? {};
  const hasNew = AUDIT_CATEGORIES.some((item) => source[item.key] != null);
  if (hasNew) return { ...source };
  const next: Record<string, number | null> = {};
  for (const [legacy, keys] of Object.entries(LEGACY_GROUP_MAP)) {
    const value = source[legacy];
    for (const key of keys) next[key] = value ?? null;
  }
  return next;
}

function ViewToggle({
  view,
  onChange,
  label,
}: {
  view: "list" | "cards";
  onChange: (next: "list" | "cards") => void;
  label: string;
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-full border border-[#e5e7eb] bg-[#fafaf8] p-0.5 dark:border-[#3f3f46] dark:bg-[#1c1c1c]"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-pressed={view === "list"}
        onClick={() => onChange("list")}
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold",
          view === "list"
            ? "bg-[#c4f542] text-[#111111]"
            : "bg-transparent text-[#6b7280] dark:text-[#d4d4d8]",
        )}
      >
        <List className="h-3.5 w-3.5" aria-hidden />
        List
      </button>
      <button
        type="button"
        aria-pressed={view === "cards"}
        onClick={() => onChange("cards")}
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold",
          view === "cards"
            ? "bg-[#c4f542] text-[#111111]"
            : "bg-transparent text-[#6b7280] dark:text-[#d4d4d8]",
        )}
      >
        <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
        Cards
      </button>
    </div>
  );
}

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

function bannerBlurb(
  summary: string | null | undefined,
  overall: number | null,
  isCompleted: boolean,
  isFailed: boolean,
) {
  if (!isCompleted) {
    return isFailed
      ? "This run stopped before scores were saved."
      : "Scores appear when the crawl finishes.";
  }
  const raw = summary ?? "";
  const missing: string[] = [];
  if (/no product page/i.test(raw)) missing.push("product page");
  if (/no cart page/i.test(raw)) missing.push("cart");
  const lead = `${overall == null ? "Scored" : `${overall}/100`} across 9 conversion groups.`;
  if (missing.length === 0) return lead;
  const tail =
    missing.length === 2
      ? "Product page and cart were not crawled."
      : `${missing[0] === "cart" ? "Cart" : "Product page"} was not crawled.`;
  return `${lead} ${tail}`;
}

export default function AuditOverviewClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const auditId = params.id;
  const { admin, pagesPath, categoryPath, listPath, listLabel } = useReportChrome();
  const leavingForAdmin = useSendAdminToAdminReport();

  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rescanning, setRescanning] = useState(false);
  const [missingCodes, setMissingCodes] = useState<string[]>([]);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [recommendations, setRecommendations] =
    useState<RecommendationsResponse | null>(null);
  const [auditFindings, setAuditFindings] = useState<AuditFinding[]>([]);
  const [findingsLayoutView, setFindingsLayoutView] = usePersistedItemViewMode(
    "list",
    "signalcart-audit-findings-view",
  );
  const [recommendationsLayoutView, setRecommendationsLayoutView] = usePersistedItemViewMode(
    "list",
    "signalcart-audit-recommendations-view",
  );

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

  const recommendationDisplayRows = useMemo(() => {
    if (recommendationRows.length > 0) {
      return recommendationRows.slice(0, RECOMMENDATIONS_DISPLAY_LIMIT);
    }
    const items = recommendations?.items ?? [];
    if (items.length > 0) {
      return items.slice(0, RECOMMENDATIONS_DISPLAY_LIMIT);
    }
    return [];
  }, [recommendationRows, recommendations?.items]);

  const recommendationsFromTopFindingsOverlap =
    recommendationRows.length === 0 && (recommendations?.items?.length ?? 0) > 0;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditById(auditId);
      if (
        !admin &&
        (data.status === "queued" ||
          data.status === "pending" ||
          data.status === "running")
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
  }, [admin, auditId, router]);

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

  if (leavingForAdmin) {
    return (
      <div className="px-4 py-10 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        Opening this report in admin…
      </div>
    );
  }

  if (loading) {
    return (
      <ReportShell title="Audit report" description="Loading checklist results">
        <div className="mb-6 h-44 animate-pulse rounded-[10px] bg-[#111111]/10" />
        <h4 className="mb-4 h-4 w-48 animate-pulse rounded bg-[#e5e7eb]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-[10px] bg-[#f4f5f3]"
            />
          ))}
        </div>
      </ReportShell>
    );
  }

  if (!audit) {
    return (
      <ReportShell title="Audit report" description="Report unavailable">
        <div className="rounded-[10px] border border-red-200 bg-red-50 py-4 text-sm text-red-700">
          {error ?? "Audit not found"}
        </div>
        <Button href={listPath} variant="secondary" className="mt-4">
          {toHeadingCase(admin ? "Back to audits" : "Back to history")}
        </Button>
      </ReportShell>
    );
  }

  const isFailed = audit.status === "failed" || audit.status === "cancelled";
  const isCompleted = audit.status === "completed";
  const strengths = audit.strengths ?? [];
  const weaknesses = audit.weaknesses ?? [];
  const categoryScores = expandCategoryScores(audit.category_scores);
  const overall = score100(audit.overall_score);
  const overallTheme = overall == null ? null : themeForScore(overall);
  const overallBox =
    overall == null
      ? "border-[#e5e7eb] bg-[#f9faf8] dark:border-[#333338] dark:bg-[#141416]"
      : Math.round(overall) >= 76
        ? "border-[#c4f542]/50 bg-[#c4f542]/12 dark:bg-[#c4f542]/14"
        : Math.round(overall) >= 51
          ? "border-[#3b82f6]/50 bg-[#3b82f6]/12 dark:bg-[#3b82f6]/16"
          : Math.round(overall) >= 26
            ? "border-[#f97316]/50 bg-[#f97316]/12 dark:bg-[#f97316]/16"
            : "border-[#dc2626]/50 bg-[#dc2626]/12 dark:bg-[#dc2626]/16";
  const displayName =
    audit.website?.display_name ?? audit.website?.domain ?? "Storefront";
  const domain = audit.website?.domain ?? "Website";

  return (
    <ReportShell
      title={toHeadingCase("Audit report")}
      description={domain}
    >
      <div className="audit-report-page dash-sharp space-y-6">
        <AppPageBanner
          className="app-page-banner--audit"
          badge="Audit report"
          BadgeIcon={FileText}
          title={
            <>
              {displayName} — your{" "}
              <BannerAccent>{toHeadingCase("checklist report")}</BannerAccent>
            </>
          }
          description={bannerBlurb(audit.summary, overall, isCompleted, isFailed)}
          imageSrc="/images/app-banners/audit-v3.jpg"
          darkImageSrc="/images/app-banners/audit-user-dark.jpg"
          imageAlt="Floating audit report paper with score gauge and checklist groups"
          primaryCta={{ href: pagesPath(audit.id), label: "Crawled pages" }}
          secondaryCta={{ href: listPath, label: listLabel }}
        >
          <ul className="flex flex-wrap gap-2">
            <li>
              <StatusBadge
                status={audit.status}
                className="app-page-banner__chip rounded-full px-3 py-1"
              />
            </li>
            {audit.website?.url ? (
              <li>
                <a
                  href={audit.website.url}
                  target="_blank"
                  rel="noreferrer"
                  className="app-page-banner__chip inline-flex max-w-[16rem] items-center gap-1.5 truncate rounded-full border border-[#c4f542]/45 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#3f6212] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)] dark:text-[#d9f99d]"
                >
                  <Globe2 className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
                  <span className="truncate">{domain}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" {...lucideDefaults} />
                </a>
              </li>
            ) : null}
          </ul>
        </AppPageBanner>

        <section className="audit-summary-panel group/summary relative overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white shadow-[0_12px_32px_rgba(17,17,17,0.05)] transition-[border-color,box-shadow] duration-500 dark:border-[#333338] dark:bg-[#171717] dark:shadow-none">
          <div className="relative grid gap-4 p-3.5 sm:gap-5 sm:p-5 lg:grid-cols-[auto_minmax(0,1fr)_minmax(12rem,15rem)] lg:items-center lg:gap-6">
            <div
              className={cn(
                "audit-summary-score mx-auto flex w-fit flex-col items-center rounded-[10px] border px-4 py-3 sm:mx-0",
                overallBox,
              )}
            >
              <HealthRing value={overall} size={108} label="Score" tone={overallTheme?.ring} />
              <p
                className={cn(
                  "mt-1 text-[10px] font-bold uppercase tracking-[0.14em]",
                  overallTheme ? overallTheme.text : "text-[#6b7280] dark:text-[#a1a1aa]",
                )}
              >
                {toHeadingCase("Overall")}
              </p>
            </div>

            <div className="min-w-0">
              <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                <StatusBadge status={audit.status} className="audit-summary-status rounded-full px-3 py-1" />
                <p className="text-[11px] leading-relaxed text-[#6b7280] dark:text-[#a1a1aa] sm:text-xs">
                  {audit.started_at
                    ? `Started ${formatWhen(audit.started_at)}`
                    : `Created ${formatWhen(audit.created_at)}`}
                  {audit.finished_at ? (
                    <>
                      <span className="hidden sm:inline"> · </span>
                      <span className="block sm:inline">
                        Finished {formatWhen(audit.finished_at)}
                      </span>
                    </>
                  ) : null}
                </p>
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                {overall == null
                  ? toHeadingCase("Score pending")
                  : `${overall}/100 · ${findingsTotalCount} findings · ${Object.keys(categoryScores).length}/4 groups`}
              </p>
              <div className="audit-summary-progress mt-3 flex items-center gap-3">
                <div className="audit-summary-progress__track h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                  <div
                    className="audit-summary-progress__fill h-full rounded-full transition-[width] duration-700"
                    style={{
                      width: `${Math.min(overall ?? 0, 100)}%`,
                      backgroundColor: overallTheme?.ring ?? "#e5e7eb",
                    }}
                  />
                </div>
                <span
                  className={cn(
                    "shrink-0 text-sm font-bold tabular-nums",
                    overallTheme ? overallTheme.text : "text-[#6b7280] dark:text-[#a1a1aa]",
                  )}
                >
                  {overall == null ? "—" : `${overall}%`}
                </span>
              </div>
              {admin ? (
                <div className="mt-3.5">
                  <Button href={listPath} variant="secondary" size="md" className="w-full sm:w-auto">
                    {toHeadingCase("Back to audits")}
                  </Button>
                </div>
              ) : (
                <div className="mt-3.5 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
                  <Button
                    type="button"
                    disabled={rescanning}
                    onClick={() => void onRescan()}
                    size="md"
                    className="audit-summary-btn-primary w-full sm:w-auto"
                  >
                    <RotateCw
                      className={cn("mr-1.5 h-4 w-4", rescanning && "animate-spin")}
                      {...lucideDefaults}
                    />
                    {rescanning ? "Starting…" : toHeadingCase("Run new scan")}
                  </Button>
                  <Button
                    href={auditProgressPath(audit.id)}
                    variant="secondary"
                    size="md"
                    className="audit-summary-btn-secondary w-full sm:w-auto"
                  >
                    {toHeadingCase("Progress")}
                  </Button>
                  {audit.website_id ? (
                    <Button
                      href={websiteDetailPath(audit.website_id)}
                      variant="secondary"
                      size="md"
                      className="audit-summary-btn-secondary w-full sm:w-auto"
                    >
                      {toHeadingCase("Store profile")}
                    </Button>
                  ) : null}
                </div>
              )}
            </div>

            <ul className="audit-summary-stats grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 lg:grid-cols-1">
              <li className="audit-summary-stat audit-summary-stat--accent flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#c4f542]/35 bg-[#eef6c4]/55 px-3 py-2.5 dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)]">
                <span className="audit-summary-stat__icon audit-summary-stat__icon--lime inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#111111] text-[#c4f542]">
                  <ClipboardList className="h-4 w-4" {...lucideDefaults} />
                </span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                    Checklist
                  </p>
                  <p className="text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    Full
                  </p>
                </div>
              </li>
              <li className="audit-summary-stat flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                <span className="audit-summary-stat__icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-white text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#fafafa]">
                  <FileSearch className="h-4 w-4" {...lucideDefaults} />
                </span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                    Findings
                  </p>
                  <p className="text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {findingsTotalCount}
                  </p>
                </div>
              </li>
              <li className="audit-summary-stat flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                <span className="audit-summary-stat__icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-white text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#fafafa]">
                  <Layers className="h-4 w-4" {...lucideDefaults} />
                </span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                    Groups
                  </p>
                  <p className="text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {Object.keys(categoryScores).length}/4
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AppSummaryStat
            label="Checklist"
            value="Full"
            icon={ClipboardList}
            accent
          />
          <AppSummaryStat
            label="Pages crawled"
            value={String(audit.pages_fetched ?? audit.pages_count ?? 0)}
            icon={Globe2}
          />
          <AppSummaryStat
            label="Findings"
            value={String(findingsTotalCount)}
            icon={FileSearch}
          />
          <AppSummaryStat
            label="Groups scored"
            value={`${Object.keys(categoryScores).length}/4`}
            icon={Layers}
            accent
          />
        </section>

        {isFailed && (
          <section className="rounded-[10px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-[#2a1212] dark:text-red-100 sm:px-6">
            {audit.error_code ? (
              <span className="font-semibold">{audit.error_code}: </span>
            ) : null}
            {audit.error_message ?? "This audit did not complete successfully."}
          </section>
        )}

        {isCompleted && audit.error_message?.startsWith("completed_with_warnings") ? (
          <section className="flex gap-3 rounded-[10px] border border-amber-200 bg-white px-4 py-3.5 shadow-[0_10px_28px_rgba(245,158,11,0.08)] dark:border-amber-500/30 dark:bg-[#1c140c] dark:shadow-none sm:px-5">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700 dark:bg-[#3a2416] dark:text-[#fdba74]">
              <TriangleAlert className="h-4 w-4" {...lucideDefaults} />
            </span>
            <div className="min-w-0 text-sm leading-6 text-amber-950 dark:text-[#f6e6d6]">
              {audit.error_message.includes("low_shopify_confidence")
                ? "This URL may not be a Shopify store — checklist results can be weaker. "
                : null}
              {audit.error_message.includes("no_product_page")
                ? "No product page was crawled — PDP checklist points may show as missing. "
                : null}
              <p className="mt-1 break-words font-mono text-[11px] leading-5 text-amber-800/80">
                {audit.error_message}
              </p>
            </div>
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
              <span className="icon-chip inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#c4f542] text-[#0a0a0a]">
                <Layers className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#111111]">
                  {toHeadingCase("Checklist groups")}
                </h2>
                <p className="text-xs text-[#6b7280]">
                  9 groups · equal-weight score out of 100
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {AUDIT_CATEGORIES.map((category, index) => {
              const score = categoryScores[category.key];
              const hasScore = typeof score === "number";
              const preview = AUDIT_CATEGORY_PREVIEWS.find(
                (item) => item.key === category.key,
              );
              const barValue = hasScore ? Math.min(Math.round(score), 100) : 0;
              const meterWidth = barValue > 0 ? Math.max(barValue, 8) : 0;
              const face = hasScore ? faceForScore(score) : null;
              const cardClassName = cn(
                "checklist-card group relative flex h-full flex-col overflow-hidden",
                auditCard,
                hasScore &&
                  cn(
                    "cursor-pointer",
                    "transition-[transform,box-shadow,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    "hover:-translate-y-1.5 hover:border-[#c4f542] hover:bg-[#fcfef6]",
                    "hover:shadow-[0_18px_40px_rgba(17,17,17,0.1),0_0_0_1px_rgba(196,245,66,0.35)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/55 focus-visible:ring-offset-2",
                    "dark:hover:border-[#c4f542] dark:hover:bg-[#1a1f14]",
                    "dark:hover:shadow-[0_20px_44px_rgba(0,0,0,0.55),0_0_0_1px_rgba(196,245,66,0.45)]",
                    "dark:focus-visible:ring-offset-[#0a0a0a]",
                    "active:translate-y-0 active:scale-[0.995]",
                  ),
              );
              const corner = CATEGORY_CORNER[category.key];
              const cornerSrc = corner
                ? theme === "dark"
                  ? corner.dark
                  : corner.light
                : undefined;
              const cardBody = (
                  <div className="relative flex min-w-0 flex-col p-4 sm:p-5">
                      {cornerSrc ? (
                        <span
                          className="pointer-events-none absolute right-3 top-3 h-[4.25rem] w-[4.25rem] overflow-hidden rounded-[12px] border-2 bg-white shadow-[0_8px_18px_rgba(17,17,17,0.08)] dark:bg-[#0a0a0a] dark:shadow-[0_10px_22px_rgba(0,0,0,0.35)]"
                          style={{ borderColor: THUMB_OUTLINE }}
                        >
                          <img
                            src={cornerSrc}
                            alt=""
                            className={cn(
                              "h-full w-full object-cover transition duration-300 group-hover:scale-105",
                              !hasScore && "opacity-40 grayscale",
                              hasScore && Math.round(score) < 26 && "opacity-70 saturate-50",
                            )}
                          />
                        </span>
                      ) : null}
                      <div className="min-w-0 pr-[4.75rem]">
                        <p className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:group-hover:text-[#c4f542]">
                          {toHeadingCase(category.label)}
                        </p>
                        {preview ? (
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#6b7280]">
                            {preview.description}
                          </p>
                        ) : null}
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <div className="flex items-end gap-2">
                          <p className={cn("text-4xl font-semibold tabular-nums tracking-tight transition-transform duration-300 group-hover:scale-[1.03] group-hover:origin-left", face?.score ?? "text-[#9ca3af]")}>
                            {hasScore ? Math.round(score) : "—"}
                          </p>
                          <span className={cn("mb-1 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums", face?.chip ?? "bg-[#f3f4f6] text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]")}>
                            {preview?.weight ?? "—"}
                          </span>
                        </div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 text-xs font-semibold",
                            hasScore
                              ? "text-[#111111] transition-[color,transform,gap] duration-300 group-hover:gap-1.5 group-hover:text-[#3f6212] dark:group-hover:text-[#c4f542]"
                              : "text-[#6b7280]",
                          )}
                        >
                          {hasScore ? toHeadingCase("Open") : toHeadingCase("Pending")}
                          {hasScore ? (
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-[opacity,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" {...lucideDefaults} />
                          ) : null}
                        </span>
                      </div>
                      <div className="relative mt-3">
                        <div className="h-[8px] overflow-hidden rounded-full bg-[#ececea] shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)] dark:bg-[#27272a] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
                          {meterWidth > 0 ? (
                            <div
                              className="h-full overflow-hidden transition-[width] duration-700"
                              style={{ width: `${meterWidth}%` }}
                            >
                              <div
                                className="score-meter-fill h-full"
                                style={{
                                  width: `calc(100% * 100 / ${meterWidth})`,
                                }}
                              />
                            </div>
                          ) : null}
                        </div>
                        {hasScore && face ? (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 z-10 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.28)] dark:bg-[#0a0a0a] dark:shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
                            style={{
                              left: `${meterWidth}%`,
                              borderColor: face.tip,
                            }}
                          >
                          </span>
                        ) : null}
                      </div>
                      {!hasScore ? (
                        <span className="mt-4 text-xs font-medium text-[#9ca3af]">
                          {toHeadingCase("Checklist pending")}
                        </span>
                      ) : null}
                  </div>
              );

              return hasScore ? (
                <Link
                  key={category.key}
                  href={categoryPath(audit.id, category.key)}
                  className={cardClassName}
                  style={{ animationDelay: `${index * 70}ms` }}
                  aria-label={`Open ${category.label} checklist`}
                >
                  {cardBody}
                </Link>
              ) : (
                <article
                  key={category.key}
                  className={cardClassName}
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  {cardBody}
                </article>
              );
            })}
          </div>
        </section>

        <section className="audit-signals-grid grid items-stretch gap-4 md:grid-cols-2">
          <article className="audit-signals-panel audit-signals-panel--strength group/panel-strength app-lower-surface dash-in relative flex min-h-0 flex-col overflow-hidden p-0">
            <div className="audit-signals-panel__head flex items-center gap-3 border-b border-[#e8ebe4] px-5 py-4 dark:border-[#333338] sm:px-6">
              <span className="audit-signals-panel__icon audit-signals-panel__icon--strength inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#ecfccb] text-[#3f6212] dark:bg-[#243014] dark:text-[#c4f542]">
                <ShieldCheck className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  {toHeadingCase("Strengths")}
                </h3>
                <p className="text-xs text-[#6b7280]">
                  {strengths.length === 0
                    ? toHeadingCase("Waiting on scored modules")
                    : `${strengths.length} present signals`}
                </p>
              </div>
            </div>
            {strengths.length === 0 ? (
              <p className="flex-1 px-5 py-6 text-sm leading-6 text-[#6b7280] sm:px-6 sm:py-8">
                {toHeadingCase("Strengths populate when checklist modules finish scoring.")}
              </p>
            ) : (
              <ul className="audit-signals-list flex-1 space-y-2 p-4 sm:p-5">
                {strengths.map((item) => (
                  <li
                    key={item}
                    className="audit-signal-row audit-signal-row--strength group/row relative flex items-start gap-2.5 overflow-hidden rounded-[10px] border border-[#d9f99d] bg-[#f7fee7]/70 px-3 py-2.5 text-sm text-[#111111] dark:border-[#3d4f22] dark:bg-[#1a220f] dark:text-[#e7f5c8]"
                  >
                    <Check
                      className="audit-signal-row__icon mt-0.5 h-4 w-4 shrink-0 text-[#65a30d]"
                      {...lucideDefaults}
                    />
                    <span className="audit-signal-row__text min-w-0 flex-1">{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
          <article className="audit-signals-panel audit-signals-panel--gaps group/panel-gaps app-lower-surface dash-in relative flex min-h-0 flex-col overflow-hidden p-0">
            <div className="audit-signals-panel__head flex items-center gap-3 border-b border-[#e8ebe4] px-5 py-4 dark:border-[#333338] sm:px-6">
              <span className="audit-signals-panel__icon audit-signals-panel__icon--gaps inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#fff7ed] text-[#c2410c] dark:bg-[#3a2416] dark:text-[#fdba74]">
                <TriangleAlert className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  {toHeadingCase("Gaps to fix")}
                </h3>
                <p className="text-xs text-[#6b7280]">
                  {weaknesses.length === 0
                    ? toHeadingCase("No missing points yet")
                    : `${weaknesses.length} open gaps`}
                </p>
              </div>
            </div>
            {weaknesses.length === 0 ? (
              <p className="flex-1 px-5 py-6 text-sm leading-6 text-[#6b7280] sm:px-6 sm:py-8">
                {toHeadingCase("Weaknesses populate from missing checklist points.")}
              </p>
            ) : (
              <ul className="audit-signals-list flex-1 space-y-2 p-4 sm:p-5">
                {weaknesses.map((item) => (
                  <li
                    key={item}
                    className="audit-signal-row audit-signal-row--gap group/row relative flex items-start gap-2.5 overflow-hidden rounded-[10px] border border-[#fed7aa] bg-[#fff7ed]/70 px-3 py-2.5 text-sm text-[#111111] dark:border-[#5c3a22] dark:bg-[#2a1c14] dark:text-[#f6e6d6]"
                  >
                    <Minus
                      className="audit-signal-row__icon mt-0.5 h-4 w-4 shrink-0 text-[#ea580c]"
                      {...lucideDefaults}
                    />
                    <span className="audit-signal-row__text min-w-0 flex-1">{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </section>

        <section className="app-lower-surface dash-in p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#111111] dark:text-[#fafafa]" {...lucideDefaults} />
                <h3 className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase("Top findings")}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                What the engines recorded as missing on this audit. Titles use checklist wording.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <ViewToggle
                view={findingsLayoutView}
                onChange={setFindingsLayoutView}
                label="Top findings view"
              />
              <p className="max-w-xs text-xs leading-relaxed text-[#6b7280] sm:text-right dark:text-[#a1a1aa]">
                Crawl facts — top {TOP_FINDINGS_LIMIT} by severity (not implementation tips)
              </p>
            </div>
          </div>
          {topFindingsRows.length === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">No findings recorded for this audit.</p>
          ) : findingsLayoutView === "list" ? (
            <ul className="mt-5 space-y-2.5">
              {topFindingsRows.map((finding, index) => {
                const checklistCode = checklistCodeFromFinding(finding);
                const accent = impactAccent(finding.severity);
                return (
                  <li
                    key={finding.id}
                    className={auditOutlineRow}
                    style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
                  >
                    <span className={cn("absolute inset-y-0 left-0 w-1", accent.bar)} aria-hidden />
                    <div className="flex flex-col gap-3 p-3.5 pl-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#4b5563]">
                              {checklistCode}
                            </span>
                          ) : null}
                        </div>
                        <h4 className="mt-2 text-sm font-semibold leading-snug text-[#111111]">
                          {finding.title}
                        </h4>
                        {finding.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                            {finding.detail}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 justify-end sm:min-w-[8.5rem]">
                        <FindingActions
                          code={checklistCode ?? finding.code}
                          className="justify-end"
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {topFindingsRows.map((finding, index) => {
                const checklistCode = checklistCodeFromFinding(finding);
                const accent = impactAccent(finding.severity);
                return (
                  <li
                    key={finding.id}
                    className={auditOutlineCard}
                    style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
                  >
                    <span
                      className={cn(
                        "absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover:h-1.5",
                        accent.bar,
                      )}
                      aria-hidden
                    />
                    <div className="relative flex h-full flex-col p-4 pt-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <ImpactLevelBadge label={finding.severity} surface="tinted" />
                        {checklistCode ? (
                          <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#4b5563]">
                            {checklistCode}
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-3 text-sm font-semibold leading-snug text-[#111111]">
                        {finding.title}
                      </h4>
                      {finding.detail ? (
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                          {finding.detail}
                        </p>
                      ) : (
                        <span className="mt-2 flex-1" aria-hidden />
                      )}
                      <div className="mt-4 flex justify-end border-t border-[#f0f1ef] pt-3 dark:border-[#333338]">
                        <FindingActions
                          code={checklistCode ?? finding.code}
                          className="justify-end"
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {findingsTotalCount > TOP_FINDINGS_LIMIT ? (
            <p className="mt-3 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
              Showing {TOP_FINDINGS_LIMIT} of {findingsTotalCount} findings. Extra checklist gaps
              get fix guides in Recommendations when they are not covered above.
            </p>
          ) : null}
        </section>

        <section className="audit-recommendations-section app-lower-surface dash-in p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#111111] dark:text-[#fafafa]" {...lucideDefaults} />
                <h3 className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase("Recommendations")}
                </h3>
              </div>
              {recommendationDisplayRows.length > 0 ? (
                <p className="mt-1 text-sm leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                  Explain-only guidance — official checklist scores stay deterministic.
                </p>
              ) : null}
            </div>
            <ViewToggle
              view={recommendationsLayoutView}
              onChange={setRecommendationsLayoutView}
              label="Recommendations view"
            />
          </div>
          {recommendationsFromTopFindingsOverlap ? (
            <p className="mt-3 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
              Showing up to {RECOMMENDATIONS_DISPLAY_LIMIT} guided tips (same codes may appear in Top
              findings).
            </p>
          ) : null}
          {recommendationDisplayRows.length === 0 ? (
            <p
              className={cn(
                auditOutlineMessage,
                "mt-4 text-sm leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]",
              )}
            >
              No recommendations yet for this audit.
            </p>
          ) : recommendationsLayoutView === "list" ? (
            <ul className="mt-5 space-y-2.5">
              {recommendationDisplayRows.map((item, index) => {
                const rowKey = `${item.checklist_code ?? "tip"}-${index}`;
                const impact = item.priority ?? "medium";
                const accent = impactAccent(impact);
                return (
                  <li
                    key={rowKey}
                    className={auditOutlineRow}
                    style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
                  >
                    <span className={cn("absolute inset-y-0 left-0 w-1", accent.bar)} aria-hidden />
                    <div className="flex flex-col gap-3 p-3.5 pl-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={impact} surface="tinted" />
                          {item.checklist_code ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#4b5563]">
                              {item.checklist_code}
                            </span>
                          ) : null}
                        </div>
                        <h4 className="mt-2 text-sm font-semibold leading-snug text-[#111111]">
                          {item.title}
                        </h4>
                        {item.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                            {item.detail}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 justify-end sm:min-w-[8.5rem]">
                        <FindingActions
                          code={item.checklist_code}
                          className="justify-end"
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recommendationDisplayRows.map((item, index) => {
                const rowKey = `${item.checklist_code ?? "tip"}-${index}`;
                const impact = item.priority ?? "medium";
                const accent = impactAccent(impact);
                return (
                  <li
                    key={rowKey}
                    className={auditOutlineCard}
                    style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
                  >
                    <span
                      className={cn(
                        "absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover:h-1.5",
                        accent.bar,
                      )}
                      aria-hidden
                    />
                    <div className="relative flex h-full flex-col p-4 pt-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <ImpactLevelBadge label={impact} surface="tinted" />
                        {item.checklist_code ? (
                          <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#4b5563]">
                            {item.checklist_code}
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-3 text-sm font-semibold leading-snug text-[#111111]">
                        {item.title}
                      </h4>
                      {item.detail ? (
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                          {item.detail}
                        </p>
                      ) : (
                        <span className="mt-2 flex-1" aria-hidden />
                      )}
                      <div className="mt-4 flex justify-end border-t border-[#f0f1ef] pt-3 dark:border-[#333338]">
                        <FindingActions
                          code={item.checklist_code}
                          className="justify-end"
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </ReportShell>
  );
}