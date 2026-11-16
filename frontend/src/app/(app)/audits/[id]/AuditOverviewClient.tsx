"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ClipboardList,
  ExternalLink,
  FileSearch,
  FileText,
  Globe2,
  Layers,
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
import { ListCardsViewToggle } from "@/components/audit/ListCardsViewToggle";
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
import { useTheme } from "@/context/ThemeContext";
import { impactAccent } from "@/lib/impactLevelStyles";
import {
  checklistCodeToLabel,
  formatAuditNarrative,
  toHeadingCase,
} from "@/lib/headingCase";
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

function recommendationSourceBadge(source: string): string {
  if (source === "ollama") return "AI Guided";
  if (source === "template_fallback") return "Template Tips";
  return toHeadingCase(source.replace(/_/g, " "));
}

const SCORE_RANK_FACE = [
  {
    score: "text-[#e11d48] dark:text-[#fb7185]",
    chip: "bg-[#fff1f2] text-[#9f1239] dark:bg-[#3f1220] dark:text-[#fecdd3]",
    bar: "bg-[#e11d48]",
  },
  {
    score: "text-[#ea580c] dark:text-[#fb923c]",
    chip: "bg-[#fff7ed] text-[#9a3412] dark:bg-[#431407] dark:text-[#fdba74]",
    bar: "bg-[#f97316]",
  },
  {
    score: "text-[#1d4ed8] dark:text-[#60a5fa]",
    chip: "bg-[#eff6ff] text-[#1e3a8a] dark:bg-[#172554] dark:text-[#bfdbfe]",
    bar: "bg-[#3b82f6]",
  },
  {
    score: "text-[#15803d] dark:text-[#4ade80]",
    chip: "bg-[#f0fdf4] text-[#166534] dark:bg-[#052e16] dark:text-[#86efac]",
    bar: "bg-[#22c55e]",
  },
] as const;

function scoreRankIndex(score: number, uniqueAscending: number[]) {
  const place = uniqueAscending.indexOf(score);
  const last = uniqueAscending.length - 1;
  if (last <= 0 || place < 0) return 3;
  if (place === 0) return 0;
  if (place === last) return 3;
  if (last === 2) return 1;
  if (place === 1) return 1;
  if (place === last - 1) return 2;
  return place * 2 < last ? 1 : 2;
}

const auditCard =
  "rounded-[10px] border border-[#e8ebe4] bg-white text-[#111111] dark:border-[#e5e7eb] dark:bg-white";

const auditListRow =
  "rounded-[10px] border border-[#e8ebe4] bg-white text-[#111111] dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa]";

const auditListRowHover =
  "cursor-default transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:bg-[#fcfef6] hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)] dark:hover:border-[#c4f542]/40 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)]";

const auditPanelHover =
  "transition-[transform,box-shadow,border-color] duration-300 hover:border-[#c4f542]/25 hover:shadow-[0_16px_36px_rgba(17,17,17,0.06)] dark:hover:border-[#c4f542]/20 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.4)]";

const auditInsightCardHover =
  "dark:border-[#333338] dark:bg-[#141416] transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-[#c4f542]/50 hover:shadow-[0_14px_32px_rgba(17,17,17,0.1)] dark:hover:border-[#c4f542]/40 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.45)]";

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
  const lead = `${overall == null ? "Scored" : `${overall}/100`} across Urgency, Trust, Product Page, and Cart.`;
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
  const [findingsView, setFindingsView] = useState<"list" | "cards">("list");
  const [recsView, setRecsView] = useState<"list" | "cards">("list");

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
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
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
  const categoryScores = audit.category_scores ?? {};
  const overall = score100(audit.overall_score);
  const displayName =
    audit.website?.display_name ?? audit.website?.domain ?? "Storefront";
  const domain = audit.website?.domain ?? "Website";

  return (
    <ReportShell
      title={toHeadingCase("Audit report")}
      description={domain}
    >
      <div className="space-y-6">
        <AppPageBanner
          className="app-page-banner--audit"
          badge="Audit report"
          BadgeIcon={FileText}
          title={
            <>
              {displayName} — Your{" "}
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
              <StatusBadge status={audit.status} />
            </li>
            {audit.website?.url ? (
              <li>
                <a
                  href={audit.website.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex max-w-[16rem] items-center gap-1.5 truncate rounded-full border border-[#c4f542]/45 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#3f6212] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)] dark:text-[#d9f99d]"
                >
                  <Globe2 className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
                  <span className="truncate">{domain}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" {...lucideDefaults} />
                </a>
              </li>
            ) : null}
          </ul>
        </AppPageBanner>

        <section className="relative overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white shadow-[0_12px_32px_rgba(17,17,17,0.05)] dark:border-[#333338] dark:bg-[#171717] dark:shadow-none">
          <div className="h-1 w-full bg-[#c4f542]" aria-hidden />
          <div className="relative grid gap-4 p-3.5 sm:gap-5 sm:p-5 lg:grid-cols-[auto_minmax(0,1fr)_minmax(12rem,15rem)] lg:items-center lg:gap-6">
            <div className="mx-auto flex w-fit flex-col items-center rounded-[10px] border border-[#c4f542]/40 bg-[#eef6c4]/50 px-4 py-3 dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)] sm:mx-0">
              <HealthRing value={overall} size={108} label="Score" />
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#3f6212] dark:text-[#bef264]">
                {toHeadingCase("Overall")}
              </p>
            </div>

            <div className="min-w-0">
              <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                <StatusBadge status={audit.status} />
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
                  : `${overall}/100 · ${findingsTotalCount} Findings · ${Object.keys(categoryScores).length}/9 Groups`}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                  <div
                    className="h-full rounded-full bg-[#c4f542] transition-[width] duration-700"
                    style={{ width: `${Math.min(overall ?? 0, 100)}%` }}
                  />
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-[#3f6212] dark:text-[#bef264]">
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
                    className="w-full sm:w-auto"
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
                    className="w-full sm:w-auto"
                  >
                    {toHeadingCase("Progress")}
                  </Button>
                  {audit.website_id ? (
                    <Button
                      href={websiteDetailPath(audit.website_id)}
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto"
                    >
                      {toHeadingCase("Store profile")}
                    </Button>
                  ) : null}
                </div>
              )}
            </div>

            <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 lg:grid-cols-1">
              <li className="flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#c4f542]/35 bg-[#eef6c4]/55 px-3 py-2.5 dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)]">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#111111] text-[#c4f542]">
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
              <li className="flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-white text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#fafafa]">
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
              <li className="flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-white text-[#111111] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#fafafa]">
                  <Layers className="h-4 w-4" {...lucideDefaults} />
                </span>
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                    Groups
                  </p>
                  <p className="text-base font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {Object.keys(categoryScores).length}/9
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
            value={`${Object.keys(categoryScores).length}/9`}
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
                  {toHeadingCase("Equal-weight score out of 100")}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(() => {
              const uniqueScores = [
                ...new Set(
                  AUDIT_CATEGORIES.map((item) => categoryScores[item.key])
                    .filter((value): value is number => typeof value === "number")
                    .map((value) => Math.round(value)),
                ),
              ].sort((a, b) => a - b);
              return AUDIT_CATEGORIES.map((category, index) => {
              const score = categoryScores[category.key];
              const hasScore = typeof score === "number";
              const preview = AUDIT_CATEGORY_PREVIEWS.find(
                (item) => item.key === category.key,
              );
              const barValue = hasScore ? Math.min(Math.round(score), 100) : 0;
              const face = hasScore
                ? SCORE_RANK_FACE[scoreRankIndex(Math.round(score), uniqueScores)]
                : null;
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
              const cardBody = (
                  <div className="grid h-full grid-cols-1 sm:grid-cols-[minmax(0,1fr)_11rem]">
                    <div className="relative flex min-w-0 flex-col px-4 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:group-hover:text-[#c4f542]">
                            {toHeadingCase(category.label)}
                          </p>
                          {preview ? (
                            <p className="mt-1 text-xs leading-5 text-[#6b7280]">
                              {preview.description}
                            </p>
                          ) : null}
                        </div>
                        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-[transform,box-shadow] duration-300 group-hover:scale-105", face?.chip ?? "bg-[#f3f4f6] text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]")}>
                          {preview?.weight ?? "—"}
                        </span>
                      </div>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <p className={cn("text-4xl font-semibold tabular-nums tracking-tight transition-transform duration-300 group-hover:scale-[1.03] group-hover:origin-left", face?.score ?? "text-[#9ca3af]")}>
                          {hasScore ? Math.round(score) : "—"}
                        </p>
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
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                        <div
                          className={cn(
                            "h-full rounded-full transition-[width,box-shadow] duration-700 group-hover:shadow-[0_0_12px_rgba(196,245,66,0.45)]",
                            face?.bar ?? "bg-[#d4d4d8]",
                          )}
                          style={{ width: hasScore ? `${barValue}%` : "0%" }}
                        />
                      </div>
                      {!hasScore ? (
                        <span className="mt-4 text-xs font-medium text-[#9ca3af]">
                          {toHeadingCase("Checklist pending")}
                        </span>
                      ) : null}
                      {hasScore ? (
                        <p className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#111111] underline decoration-[#111111]/35 underline-offset-[5px] transition-[gap,text-decoration-color] duration-300 group-hover:gap-2 group-hover:decoration-[#c4f542] dark:text-[#fafafa] dark:decoration-[#fafafa]/45 dark:group-hover:decoration-[#c4f542]">
                          {toHeadingCase(`Open ${category.label}`)}
                          <ArrowUpRight className="h-4 w-4" {...lucideDefaults} />
                        </p>
                      ) : null}
                    </div>
                    <div className="checklist-card-preview relative isolate aspect-square w-full overflow-hidden border-t border-[#e5e7eb] bg-[#f4f5f3] transition-[border-color] duration-300 group-hover:border-[#c4f542]/40 sm:aspect-auto sm:h-full sm:min-h-[12rem] sm:w-[11rem] sm:shrink-0 sm:border-l sm:border-t-0 dark:border-[#333338] dark:bg-[#141416]">
                      <Image
                        key={theme === "dark" ? category.darkImageSrc : category.imageSrc}
                        src={theme === "dark" ? category.darkImageSrc : category.imageSrc}
                        alt={`${category.label} checklist preview`}
                        fill
                        sizes="(max-width: 640px) 100vw, 176px"
                        className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                        priority={index < 2}
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-[#c4f542]/0 transition-colors duration-300 group-hover:bg-[#c4f542]/10"
                        aria-hidden
                      />
                    </div>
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
            });
            })()}
          </div>
        </section>

        <section className="grid items-stretch gap-4 md:grid-cols-2">
          <article className="app-lower-surface dash-in group/strengths flex min-h-0 flex-col overflow-hidden p-0 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#c4f542]/35 hover:shadow-[0_16px_36px_rgba(17,17,17,0.08)] dark:hover:border-[#c4f542]/30 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
            <div className="flex items-center gap-3 border-b border-[#e8ebe4] px-5 py-4 transition-colors duration-300 group-hover/strengths:border-[#c4f542]/25 dark:border-[#333338] dark:group-hover/strengths:border-[#c4f542]/20 sm:px-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#ecfccb] text-[#3f6212] transition-transform duration-300 group-hover/strengths:scale-105 dark:bg-[#243014] dark:text-[#c4f542]">
                <ShieldCheck className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  {toHeadingCase("Strengths")}
                </h3>
                <p className="text-xs text-[#6b7280]">
                  {strengths.length === 0
                    ? toHeadingCase("Waiting on scored modules")
                    : toHeadingCase(`${strengths.length} present signals`)}
                </p>
              </div>
            </div>
            {strengths.length === 0 ? (
              <p className="flex-1 px-5 py-6 text-sm leading-6 text-[#6b7280] sm:px-6 sm:py-8">
                {toHeadingCase("Strengths populate when checklist modules finish scoring.")}
              </p>
            ) : (
              <ul className="flex-1 space-y-2 p-4 sm:p-5">
                {strengths.map((item) => (
                  <li
                    key={item}
                    className="group flex cursor-default items-start gap-2.5 rounded-[10px] border border-[#d9f99d] bg-[#f7fee7]/70 px-3 py-2.5 text-sm text-[#111111] transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#bef264] hover:bg-[#f7fee7] hover:shadow-[0_10px_24px_rgba(101,163,13,0.14)] dark:border-[#3d4f22] dark:bg-[#1a220f] dark:text-[#e7f5c8] dark:hover:border-[#c4f542]/50 dark:hover:bg-[#1f2912] dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#65a30d] transition-transform duration-300 group-hover:scale-110" {...lucideDefaults} />
                    <span>{toHeadingCase(item)}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
          <article className="app-lower-surface dash-in group/gaps flex min-h-0 flex-col overflow-hidden p-0 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#c4f542]/35 hover:shadow-[0_16px_36px_rgba(17,17,17,0.08)] dark:hover:border-[#c4f542]/30 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
            <div className="flex items-center gap-3 border-b border-[#e8ebe4] px-5 py-4 transition-colors duration-300 group-hover/gaps:border-[#c4f542]/25 dark:border-[#333338] dark:group-hover/gaps:border-[#c4f542]/20 sm:px-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#fff7ed] text-[#c2410c] transition-transform duration-300 group-hover/gaps:scale-105 dark:bg-[#3a2416] dark:text-[#fdba74]">
                <TriangleAlert className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  {toHeadingCase("Gaps to fix")}
                </h3>
                <p className="text-xs text-[#6b7280]">
                  {weaknesses.length === 0
                    ? toHeadingCase("No missing points yet")
                    : toHeadingCase(`${weaknesses.length} open gaps`)}
                </p>
              </div>
            </div>
            {weaknesses.length === 0 ? (
              <p className="flex-1 px-5 py-6 text-sm leading-6 text-[#6b7280] sm:px-6 sm:py-8">
                {toHeadingCase("Weaknesses populate from missing checklist points.")}
              </p>
            ) : (
              <ul className="flex-1 space-y-2 p-4 sm:p-5">
                {weaknesses.map((item) => (
                  <li
                    key={item}
                    className="group flex cursor-default items-start gap-2.5 rounded-[10px] border border-[#fed7aa] bg-[#fff7ed]/70 px-3 py-2.5 text-sm text-[#111111] transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#fdba74] hover:bg-[#fff7ed] hover:shadow-[0_10px_24px_rgba(234,88,12,0.12)] dark:border-[#5c3a22] dark:bg-[#2a1c14] dark:text-[#f6e6d6] dark:hover:border-[#c4f542]/45 dark:hover:bg-[#331f14] dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
                  >
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[#ea580c] transition-transform duration-300 group-hover:scale-110" {...lucideDefaults} />
                    <span>{toHeadingCase(item)}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </section>

        <section className={cn("app-lower-surface dash-in group/top-findings p-5 sm:p-6", auditPanelHover)}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#111111] transition-transform duration-300 group-hover/top-findings:scale-110 dark:text-[#fafafa]" {...lucideDefaults} />
                <h3 className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase("Top findings")}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                {formatAuditNarrative(
                  "What the engines recorded as missing on this audit. Titles use checklist wording.",
                )}
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-2 sm:items-end">
              <ListCardsViewToggle
                mode={findingsView}
                onChange={setFindingsView}
                label="Top findings view"
                size="compact"
              />
              <p className="max-w-xs text-xs leading-relaxed text-[#6b7280] sm:text-right dark:text-[#a1a1aa]">
                {formatAuditNarrative(
                  `Crawl facts — top ${TOP_FINDINGS_LIMIT} by severity (not implementation tips)`,
                )}
              </p>
            </div>
          </div>
          {topFindingsRows.length === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase("No findings recorded for this audit.")}
            </p>
          ) : findingsView === "list" ? (
            <ul className="mt-5 space-y-2.5">
              {topFindingsRows.map((finding, index) => {
                const checklistCode = checklistCodeFromFinding(finding);
                const accent = impactAccent(finding.severity);
                return (
                  <li
                    key={finding.id}
                    className={cn("group relative overflow-hidden", auditListRow, auditListRowHover)}
                    style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
                  >
                    <span
                      className={cn(
                        "absolute inset-y-0 left-0 w-1 transition-all duration-300 group-hover:w-1.5",
                        accent.bar,
                      )}
                      aria-hidden
                    />
                    <div className="flex flex-col gap-3 p-3.5 pl-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 text-[10px] font-medium text-[#4b5563] transition-colors duration-300 group-hover:border-[#c4f542]/35 group-hover:bg-[#f7fee7]/80 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#d4d4d8] dark:group-hover:border-[#c4f542]/30">
                              {checklistCodeToLabel(checklistCode)}
                            </span>
                          ) : null}
                        </div>
                        <h4 className="mt-2 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:group-hover:text-[#d9f99d]">
                          {formatAuditNarrative(finding.title)}
                        </h4>
                        {finding.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                            {formatAuditNarrative(finding.detail)}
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
                    className={cn(
                      "checklist-card group relative flex h-full flex-col overflow-hidden",
                      auditCard,
                      auditInsightCardHover,
                    )}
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
                          <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 text-[10px] font-medium text-[#4b5563]">
                            {checklistCodeToLabel(checklistCode)}
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-3 text-sm font-semibold leading-snug text-[#111111]">
                        {formatAuditNarrative(finding.title)}
                      </h4>
                      {finding.detail ? (
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                          {formatAuditNarrative(finding.detail)}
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
              {toHeadingCase(`Showing ${TOP_FINDINGS_LIMIT}`)} of {findingsTotalCount}{" "}
              {toHeadingCase(
                "findings. Extra checklist gaps get fix guides in Recommendations when they are not covered above.",
              )}
            </p>
          ) : null}
        </section>

        <section className={cn("app-lower-surface dash-in group/recommendations p-5 sm:p-6", auditPanelHover)}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#111111] transition-transform duration-300 group-hover/recommendations:scale-110 dark:text-[#fafafa]" {...lucideDefaults} />
                <h3 className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase("Recommendations")}
                </h3>
                {recommendations?.source ? (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
                      recommendations.source === "ollama"
                        ? "bg-[#c4f542] text-black"
                        : "bg-[#f3f4f6] text-[#6b7280] dark:bg-[#27272a] dark:text-[#a1a1aa]",
                    )}
                  >
                    {recommendationSourceBadge(recommendations.source)}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                {formatAuditNarrative(
                  "Explain-only guidance — official checklist scores stay deterministic.",
                )}
              </p>
            </div>
            <ListCardsViewToggle
              mode={recsView}
              onChange={setRecsView}
              label="Recommendations view"
              size="compact"
            />
          </div>
          {recommendationRows.length === 0 ? (
            <p className="mt-4 rounded-[10px] border border-transparent px-3 py-3 text-sm text-[#6b7280] transition-[border-color,background-color] duration-300 group-hover/recommendations:border-[#c4f542]/20 group-hover/recommendations:bg-[#c4f542]/[0.04] dark:text-[#a1a1aa] dark:group-hover/recommendations:border-[#c4f542]/15 dark:group-hover/recommendations:bg-[#c4f542]/[0.06]">
              {recommendations?.items?.length
                ? formatAuditNarrative(
                    "Every guided tip matches a code already in Top findings. Open those cards for Examples, or open checklist groups above.",
                  )
                : formatAuditNarrative("No recommendations yet for this audit.")}
            </p>
          ) : recsView === "list" ? (
            <ul className="mt-5 space-y-2.5">
              {recommendationRows.map((item, index) => {
                const rowKey = `${item.checklist_code ?? "tip"}-${index}`;
                const impact = item.priority ?? "medium";
                const accent = impactAccent(impact);
                return (
                  <li
                    key={rowKey}
                    className={cn("group relative overflow-hidden", auditListRow, auditListRowHover)}
                    style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
                  >
                    <span
                      className={cn(
                        "absolute inset-y-0 left-0 w-1 transition-all duration-300 group-hover:w-1.5",
                        accent.bar,
                      )}
                      aria-hidden
                    />
                    <div className="flex flex-col gap-3 p-3.5 pl-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={impact} surface="tinted" />
                          {item.checklist_code ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 text-[10px] font-medium text-[#4b5563] transition-colors duration-300 group-hover:border-[#c4f542]/35 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:group-hover:border-[#c4f542]/30">
                              {checklistCodeToLabel(item.checklist_code)}
                            </span>
                          ) : null}
                        </div>
                        <h4 className="mt-2 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:group-hover:text-[#d9f99d]">
                          {formatAuditNarrative(item.title)}
                        </h4>
                        {item.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                            {formatAuditNarrative(item.detail)}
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
              {recommendationRows.map((item, index) => {
                const rowKey = `${item.checklist_code ?? "tip"}-${index}`;
                const impact = item.priority ?? "medium";
                const accent = impactAccent(impact);
                return (
                  <li
                    key={rowKey}
                    className={cn(
                      "checklist-card group relative flex h-full flex-col overflow-hidden",
                      auditCard,
                      auditInsightCardHover,
                    )}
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
                          <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 text-[10px] font-medium text-[#4b5563] transition-colors duration-300 group-hover:border-[#c4f542]/35 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:group-hover:border-[#c4f542]/30">
                            {checklistCodeToLabel(item.checklist_code)}
                          </span>
                        ) : null}
                      </div>
                      <h4 className="mt-3 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:group-hover:text-[#d9f99d]">
                        {formatAuditNarrative(item.title)}
                      </h4>
                      {item.detail ? (
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[#4b5563] dark:text-white">
                          {formatAuditNarrative(item.detail)}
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