"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Layers,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Timer,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import {
  fetchAuditCategory,
  type AuditCategoryReport,
} from "@/api/audits";
import { ImpactLevelBadge } from "@/components/audit/FindingMetaBadges";
import { ChecklistPanel, ItemViewToggle } from "@/components/audit/ChecklistPanel";
import { usePersistedItemViewMode } from "@/hooks/usePersistedItemViewMode";
import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { ExampleButton } from "@/components/examples/ExampleButton";
import { HealthRing } from "@/components/dashboard/HealthRing";
import {
  ReportShell,
  useReportChrome,
  useSendAdminToAdminReport,
} from "@/components/audit/reportChrome";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AUDIT_CATEGORIES } from "@/constants/report";
import {
  CHECKLIST_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { useTheme } from "@/context/ThemeContext";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const CATEGORY_BANNER: Record<
  string,
  {
    imageSrc: string;
    darkImageSrc: string;
    imageAlt: string;
    accent: string;
    BadgeIcon: LucideIcon;
    titleLead: string;
    toneClass: string;
  }
> = {
  sale_urgency: {
    imageSrc: "/images/app-banners/banner-sale-urgency-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-sale-urgency-dark-v4.jpg",
    imageAlt: "Countdown clock with a limited offer and sale box",
    accent: "sale urgency",
    BadgeIcon: Timer,
    titleLead: "Drive action with",
    toneClass: "app-page-banner--urgency",
  },
  stock_pressure: {
    imageSrc: "/images/app-banners/banner-stock-pressure-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-stock-pressure-dark-v4.jpg",
    imageAlt: "Only 3 left badge with buy 1, 2, and 3 deal cards",
    accent: "stock pressure",
    BadgeIcon: Timer,
    titleLead: "Create demand with",
    toneClass: "app-page-banner--urgency",
  },
  buy_bar: {
    imageSrc: "/images/app-banners/banner-buy-bar-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-buy-bar-dark-v4.jpg",
    imageAlt: "Sticky add to cart bar pinned while the page scrolls",
    accent: "buy bar",
    BadgeIcon: Timer,
    titleLead: "Keep checkout in view with",
    toneClass: "app-page-banner--urgency",
  },
  social_proof: {
    imageSrc: "/images/app-banners/banner-social-proof-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-social-proof-dark-v4.jpg",
    imageAlt: "Star rating, written reviews, photo reviews, and a review video",
    accent: "social proof",
    BadgeIcon: ShieldCheck,
    titleLead: "Show shoppers",
    toneClass: "app-page-banner--trust",
  },
  brand_trust: {
    imageSrc: "/images/app-banners/banner-brand-trust-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-brand-trust-dark-v4.jpg",
    imageAlt: "Payment methods, brand marquee, and trust benefit icons",
    accent: "brand trust",
    BadgeIcon: ShieldCheck,
    titleLead: "Build confidence with",
    toneClass: "app-page-banner--trust",
  },
  product_clarity: {
    imageSrc: "/images/app-banners/banner-product-clarity-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-product-clarity-dark-v4.jpg",
    imageAlt: "Product title, price, stock, color swatches, sizes, and benefits",
    accent: "product clarity",
    BadgeIcon: ClipboardList,
    titleLead: "Make the offer clear with",
    toneClass: "app-page-banner--pdp",
  },
  product_education: {
    imageSrc: "/images/app-banners/banner-product-education-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-product-education-dark-v4.jpg",
    imageAlt: "Product FAQ, ours versus standard comparison, and how-to-use steps",
    accent: "product education",
    BadgeIcon: ClipboardList,
    titleLead: "Teach the product with",
    toneClass: "app-page-banner--pdp",
  },
  discovery: {
    imageSrc: "/images/app-banners/banner-discovery-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-discovery-dark-v4.jpg",
    imageAlt: "Wishlist heart and a related products row",
    accent: "discovery",
    BadgeIcon: ShoppingCart,
    titleLead: "Keep shoppers browsing with",
    toneClass: "app-page-banner--cart",
  },
  checkout_ease: {
    imageSrc: "/images/app-banners/banner-checkout-ease-light-v5.jpg",
    darkImageSrc: "/images/app-banners/banner-checkout-ease-dark-v4.jpg",
    imageAlt: "Cart with quantity, subtotal, checkout, express pay, and FAQ",
    accent: "checkout ease",
    BadgeIcon: ShoppingCart,
    titleLead: "Close the sale with",
    toneClass: "app-page-banner--cart",
  },
};

function fallbackChecklist(
  category: string,
  findings: AuditCategoryReport["findings"],
) {
  const missingCodes = new Set(
    findings
      .map((finding) => {
        if (finding.code.startsWith("missing_")) {
          return finding.code.slice("missing_".length);
        }
        return null;
      })
      .filter((code): code is string => Boolean(code)),
  );
  const detailByCode = new Map(
    findings
      .filter((finding) => finding.code.startsWith("missing_"))
      .map((finding) => [
        finding.code.slice("missing_".length),
        finding.detail ?? finding.title,
      ]),
  );

  return CHECKLIST_POINTS.filter(
    (point) => point.group === (category as ChecklistGroup),
  ).map((point) => {
    const present = !missingCodes.has(point.code);
    return {
      code: point.code,
      label: point.label,
      present,
      description: point.description,
      marks: point.marks,
      finding_code: present ? null : `missing_${point.code}`,
      detail: present ? null : detailByCode.get(point.code) ?? point.description,
    };
  });
}

function codeFromFinding(raw: string): string | null {
  const code = raw.trim();
  if (!code) return null;
  if (code.startsWith("missing_")) return code.slice("missing_".length);
  return code;
}

function scoreBand(score: number | null) {
  const value = score == null ? -1 : Math.round(score);
  if (value >= 76) {
    return {
      label: "Strong",
      bar: "bg-[#22c55e]",
      text: "text-[#15803d] dark:text-[#4ade80]",
      chip: "border-[#22c55e]/45 bg-[#f0fdf4] dark:border-[#166534] dark:bg-[#052e16]",
      glow: "bg-[#22c55e]/20",
      ring: "#22c55e",
      tip: "#22c55e",
    };
  }
  if (value >= 51) {
    return {
      label: "Solid",
      bar: "bg-[#3b82f6]",
      text: "text-[#1d4ed8] dark:text-[#60a5fa]",
      chip: "border-[#3b82f6]/45 bg-[#eff6ff] dark:border-[#1e3a8a] dark:bg-[#172554]",
      glow: "bg-[#3b82f6]/20",
      ring: "#3b82f6",
      tip: "#3b82f6",
    };
  }
  if (value >= 26) {
    return {
      label: "Partial",
      bar: "bg-[#f97316]",
      text: "text-[#c2410c] dark:text-[#fdba74]",
      chip: "border-[#f97316]/50 bg-[#fff7ed] dark:border-[#9a3412] dark:bg-[#431407]",
      glow: "bg-[#f97316]/20",
      ring: "#f97316",
      tip: "#f97316",
    };
  }
  return {
    label: "Weak",
    bar: "bg-[#b91c1c]",
    text: "text-[#991b1b] dark:text-[#f87171]",
    chip: "border-[#991b1b]/35 bg-[#b91c1c]/12 dark:border-[#b91c1c]/65 dark:bg-[#b91c1c]/28",
    glow: "bg-[#b91c1c]/20",
    ring: "#b91c1c",
    tip: "#ef4444",
  };
}

export default function CategoryReportClient() {
  const params = useParams<{ id: string; category: string }>();
  const { theme: colorMode } = useTheme();
  const { detailPath, categoryPath, listPath, listLabel } = useReportChrome();
  const leavingForAdmin = useSendAdminToAdminReport();
  const auditId = params.id;
  const category = params.category;

  const known = AUDIT_CATEGORIES.some((item) => item.key === category);
  const preview = AUDIT_CATEGORY_PREVIEWS.find((item) => item.key === category);
  const [report, setReport] = useState<AuditCategoryReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [checklistView, setChecklistView] = usePersistedItemViewMode(
    "list",
    "signalcart-checklist-view-mode",
  );
  const [findingsView, setFindingsView] = usePersistedItemViewMode(
    "list",
    "signalcart-findings-view-mode",
  );
  const load = useCallback(async () => {
    if (!known) {
      setError("Unknown category");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditCategory(auditId, category);
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load category");
    } finally {
      setLoading(false);
    }
  }, [auditId, category, known]);

  useEffect(() => {
    void load();
  }, [load]);

  const checklist = useMemo(() => {
    if (!report) return [];
    if (report.checklist && report.checklist.length > 0) {
      return report.checklist;
    }
    return fallbackChecklist(category, report.findings);
  }, [category, report]);

  const presentCount =
    report?.checklist_present ?? checklist.filter((item) => item.present).length;
  const totalCount = report?.checklist_total ?? checklist.length;
  const score =
    report?.score != null && !Number.isNaN(Number(report.score))
      ? Math.round(Number(report.score))
      : null;
  const scoreBar = score ?? 0;
  const band = scoreBand(score);
  const missingCount = Math.max(totalCount - presentCount, 0);
  const readout = score == null ? "Unscored" : band.label;
  const banner = CATEGORY_BANNER[category] ?? {
    imageSrc: "/images/app-banners/audit-v3.jpg",
    imageAlt: "Checklist group report",
    accent: report?.label ?? "checklist group",
    BadgeIcon: Sparkles,
    titleLead: "Review your",
    toneClass: "app-page-banner--audit",
  };
  const BannerBadgeIcon = banner.BadgeIcon;

  if (leavingForAdmin) {
    return (
      <div className="px-4 py-10 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        Opening this report in admin…
      </div>
    );
  }

  return (
    <ReportShell
      title={report?.label ?? toHeadingCase("Category report")}
      description={preview?.description ?? "Shopify checklist group score"}
    >
      {loading ? (
        <div className="space-y-6">
          <div className="h-52 animate-pulse rounded-[10px] bg-[#e5e7eb]/80 dark:bg-[#27272a]" />
          <div className="h-12 animate-pulse rounded-[10px] bg-[#f4f5f3] dark:bg-[#1c1c1f]" />
          <div className="h-96 animate-pulse rounded-[10px] bg-white shadow-sm dark:bg-[#171717] dark:shadow-none" />
        </div>
      ) : error ? (
        <section className="rounded-[10px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 dark:border-red-500/30 dark:text-red-200">
          {error}
        </section>
      ) : !report ? (
        <p className="text-sm text-[#6b7280]">No report.</p>
      ) : (
        <div className="space-y-5">
          <AppPageBanner
            className={banner.toneClass}
            badge={report.label}
            BadgeIcon={BannerBadgeIcon}
            title={
              <>
                {toHeadingCase(banner.titleLead)}{" "}
                <BannerAccent>{toHeadingCase(banner.accent)}</BannerAccent>
              </>
            }
            description={
              preview?.description ?? "Shopify checklist group score and missing features."
            }
            imageSrc={banner.imageSrc}
            darkImageSrc={banner.darkImageSrc}
            imageAlt={banner.imageAlt}
            primaryCta={{
              href: detailPath(auditId),
              label: "Full report",
            }}
            secondaryCta={{ href: listPath, label: listLabel }}
          />

          <section
            className={cn(
              "relative overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white shadow-[0_12px_32px_rgba(17,17,17,0.05)] dark:border-[#333338] dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
            )}
          >
              <div
              className={cn(
                "pointer-events-none absolute -right-16 top-0 h-40 w-40 rounded-full blur-3xl",
                band.glow,
              )}
              aria-hidden
            />
            <div className="relative grid gap-4 p-3.5 sm:gap-5 sm:p-5 lg:grid-cols-[auto_minmax(0,1fr)_minmax(11rem,14rem)] lg:items-start lg:gap-6 lg:p-5">
              <div
                className={cn(
                  "mx-auto flex w-fit flex-col items-center rounded-[10px] border px-4 py-3 sm:mx-0",
                  band.chip,
                )}
              >
                <HealthRing
                  value={score}
                  size={108}
                  label="Score"
                  tone={band.ring}
                  onDark={colorMode === "dark"}
                />
                <p className={cn("mt-1 text-[10px] font-bold uppercase tracking-[0.14em]", band.text)}>
                  {toHeadingCase(report.label)}
                </p>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#111111] text-[#c4f542]">
                    <BannerBadgeIcon className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                      {toHeadingCase("How this group scores")}
                    </p>
                    <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                      {presentCount} present · {missingCount} missing · weight{" "}
                      {(report.weight * 100).toFixed(0)}%
                    </p>
                  </div>
                  <span
                    className={cn(
                      "ml-auto rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
                      band.chip,
                      band.text,
                    )}
                  >
                    {readout}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="relative min-w-0 flex-1">
                    <div className="h-3 overflow-hidden rounded-full bg-[#ececea] shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)] dark:bg-[#27272a] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]">
                      <div
                        className="score-meter-fill h-full transition-[width] duration-700"
                        style={
                          {
                            width: `${Math.max(Math.min(scoreBar, 100), 8)}%`,
                            "--meter": Math.max(Math.min(scoreBar, 100), 8),
                          } as CSSProperties
                        }
                      />
                    </div>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 z-10 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.28)] dark:bg-[#0a0a0a] dark:shadow-[0_2px_8px_rgba(0,0,0,0.55)]"
                      style={{
                        left: `${Math.max(Math.min(scoreBar, 100), 8)}%`,
                        borderColor: band.tip,
                      }}
                    >
                      <Star
                        className="h-3 w-3"
                        style={{ color: band.tip }}
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      />
                    </span>
                  </div>
                  <span className={cn("shrink-0 text-sm font-bold tabular-nums", band.text)}>
                    {score == null ? "—" : `${score}%`}
                  </span>
                </div>
                <p className="mt-2.5 text-[11px] text-[#9ca3af] dark:text-[#a1a1aa]">
                  Formula {report.formula_version}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 lg:grid-cols-1">
                <li className="flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#ffffff] text-[#1c1c1c] shadow-sm dark:bg-[#0a0a0a] dark:text-[#f4f4f5] dark:shadow-none">
                    <Layers className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                      Weight
                    </p>
                    <p className="text-lg font-semibold tabular-nums text-[#1c1c1c] dark:text-[#f4f4f5]">
                      {(report.weight * 100).toFixed(0)}%
                    </p>
                  </div>
                </li>
                <li className="flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#111111] text-[#c4f542]">
                    <CheckCircle2 className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                      Present
                    </p>
                    <p className="text-lg font-semibold tabular-nums text-[#1c1c1c] dark:text-[#f4f4f5]">
                      {presentCount}
                      <span className="text-sm font-medium text-[#9ca3af] dark:text-[#a1a1aa]">/{totalCount}</span>
                    </p>
                  </div>
                </li>
                <li className="flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 dark:border-[#333338] dark:bg-[#141416]">
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px]",
                      missingCount > 0
                        ? "bg-[#fff1f2] text-[#be123c] dark:bg-[#3a1520] dark:text-[#fda4af]"
                        : "bg-[#eef6c4] text-[#3f6212] dark:bg-[#1a220f] dark:text-[#c4f542]",
                    )}
                  >
                    <XCircle className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                      Missing
                    </p>
                    <p className="text-lg font-semibold tabular-nums text-[#1c1c1c] dark:text-[#f4f4f5]">
                      {missingCount}
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </section>

          <nav
            className="dash-in dash-d1 flex flex-nowrap gap-2 overflow-x-auto pb-1 [scrollbar-width:thin] min-[1280px]:grid min-[1280px]:grid-cols-9 min-[1280px]:overflow-visible"
            aria-label="Category groups"
          >
            {AUDIT_CATEGORIES.map((item) => {
              const active = item.key === category;
              const bannerMeta = CATEGORY_BANNER[item.key];
              const Icon = bannerMeta?.BadgeIcon ?? Layers;
              return (
                <Link
                  key={item.key}
                  href={categoryPath(auditId, item.key)}
                  aria-current={active ? "page" : undefined}
                  title={item.label}
                  className={cn(
                    "inline-flex h-11 w-full min-w-[7.25rem] shrink-0 items-center justify-center gap-1.5 rounded-[10px] border px-2 min-[1280px]:min-w-0 min-[1280px]:px-1.5",
                    "text-[12px] font-semibold leading-none tracking-tight",
                    "transition-[transform,border-color,background-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    "hover:-translate-y-0.5",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/55 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
                    active
                      ? "border-[#c4f542] bg-[#c4f542] text-[#111111] shadow-[0_8px_18px_rgba(196,245,66,0.28)]"
                      : "border-[#e5e7eb] bg-white text-[#111111] shadow-sm hover:border-[#c4f542] hover:bg-[#f7fcec] dark:border-[#333338] dark:bg-[#171717] dark:text-[#fafafa] dark:shadow-none dark:hover:border-[#c4f542] dark:hover:bg-[#1c2214]",
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
                  <span className="truncate">{toHeadingCase(item.label)}</span>
                </Link>
              );
            })}
          </nav>

          <section className="app-lower-surface dash-in dash-d2 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e5e7eb] pb-4 dark:border-[#333338]">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542]">
                  <ClipboardList className="h-4 w-4" {...lucideDefaults} />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[#111111]">
                    {toHeadingCase("Conversion checklist")}
                  </h2>
                  <p className="text-xs text-[#6b7280]">
                    Present vs missing · Example mocks on each row
                  </p>
                </div>
              </div>
              <p className="rounded-full bg-[#f4f5f3] px-3 py-1 text-xs font-semibold tabular-nums text-[#1c1c1c] dark:bg-[#27272a] dark:text-[#f4f4f5]">
                {presentCount}/{totalCount} present
              </p>
            </div>
            <div className="mt-5">
              <ChecklistPanel
                items={checklist}
                presentCount={presentCount}
                totalCount={totalCount}
                showSummary={false}
                viewMode={checklistView}
                onViewModeChange={setChecklistView}
              />
            </div>
          </section>

          <section className="app-lower-surface dash-in dash-d3 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#111111]" {...lucideDefaults} />
                <h2 className="text-base font-semibold text-[#111111]">
                  {toHeadingCase(`Missing findings (${report.findings_total})`)}
                </h2>
              </div>
              {report.findings.length > 0 ? (
                <ItemViewToggle mode={findingsView} onChange={setFindingsView} />
              ) : null}
            </div>
            <p className="mt-1 text-sm text-[#6b7280]">
              Only gaps detected in this group.
            </p>
            {report.findings.length === 0 ? (
              <p className="mt-4 rounded-[10px] border border-dashed border-[#c4f542]/40 bg-[#eef6c4]/30 px-4 py-6 text-center text-sm text-[#3f6212] dark:!border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)] dark:!text-[#d9f99d]">
                All checklist points present in this group.
              </p>
            ) : findingsView === "list" ? (
              <ul className="mt-5 overflow-hidden rounded-[14px] border border-[#e8ebe4] bg-white dark:border-[#2a2a2a] dark:bg-[#141414]">
                {report.findings.map((finding) => {
                  const checklistCode = codeFromFinding(finding.code);
                  return (
                    <li
                      key={finding.id}
                      className="flex flex-col items-start gap-3 border-b border-[#f3f4f6] px-4 py-3.5 last:border-b-0 dark:border-[#27272a] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                              {checklistCode}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 text-sm font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                          {finding.title}
                        </h3>
                        {finding.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                            {finding.detail}
                          </p>
                        ) : null}
                      </div>
                      <ExampleButton
                        code={checklistCode ?? finding.code}
                        className="self-start"
                      />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {report.findings.map((finding) => {
                  const checklistCode = codeFromFinding(finding.code);
                  return (
                    <li
                      key={finding.id}
                      className="flex h-full flex-col rounded-[10px] border border-[#e8ebe4] bg-white dark:border-[#333338] dark:bg-[#171717]"
                    >
                      <div className="flex h-full flex-col p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                              {checklistCode}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-sm font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                          {finding.title}
                        </h3>
                        {finding.detail ? (
                          <p className="mt-2 flex-1 text-xs leading-relaxed text-[#6b7280]">
                            {finding.detail}
                          </p>
                        ) : (
                          <span className="mt-2 flex-1" aria-hidden />
                        )}
                        <div className="mt-4 flex justify-start border-t border-[#f0f1ef] pt-3 dark:border-[#333338]">
                          <ExampleButton code={checklistCode ?? finding.code} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </ReportShell>
  );
}