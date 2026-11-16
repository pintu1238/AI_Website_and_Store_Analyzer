"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Layers,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Timer,
  XCircle,
  type LucideIcon,
} from "lucide-react";

import {
  fetchAuditCategory,
  type AuditCategoryReport,
} from "@/api/audits";
import { ImpactLevelBadge } from "@/components/audit/FindingMetaBadges";
import { ChecklistPanel, ItemViewToggle, type ItemViewMode } from "@/components/audit/ChecklistPanel";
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
import {
  checklistCodeToLabel,
  formatAuditNarrative,
  formatCategoryPreviewList,
} from "@/lib/headingCase";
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
    imageSrc: "/images/app-banners/urgency-v3.jpg",
    darkImageSrc: "/images/app-banners/urgency-user-dark.jpg",
    imageAlt: "Giant countdown clock with limited offer tags",
    accent: "sale urgency",
    BadgeIcon: Timer,
    titleLead: "Drive action with",
    toneClass: "app-page-banner--urgency",
  },
  stock_pressure: {
    imageSrc: "/images/app-banners/urgency-v3.jpg",
    darkImageSrc: "/images/app-banners/urgency-user-dark.jpg",
    imageAlt: "Low stock and quantity deal signals",
    accent: "stock pressure",
    BadgeIcon: Timer,
    titleLead: "Create scarcity with",
    toneClass: "app-page-banner--urgency",
  },
  buy_bar: {
    imageSrc: "/images/app-banners/urgency-v3.jpg",
    darkImageSrc: "/images/app-banners/urgency-user-dark.jpg",
    imageAlt: "Sticky add to cart bar on a product page",
    accent: "buy bar",
    BadgeIcon: Timer,
    titleLead: "Keep the CTA visible with",
    toneClass: "app-page-banner--urgency",
  },
  social_proof: {
    imageSrc: "/images/app-banners/trust-v3.jpg",
    darkImageSrc: "/images/app-banners/trust-user-dark.jpg",
    imageAlt: "Star rating, reviews, and photo proof",
    accent: "social proof",
    BadgeIcon: ShieldCheck,
    titleLead: "Build confidence with",
    toneClass: "app-page-banner--trust",
  },
  brand_trust: {
    imageSrc: "/images/app-banners/trust-v3.jpg",
    darkImageSrc: "/images/app-banners/trust-user-dark.jpg",
    imageAlt: "Brand logos, payment badges, and trust benefits",
    accent: "brand trust",
    BadgeIcon: ShieldCheck,
    titleLead: "Signal reliability with",
    toneClass: "app-page-banner--trust",
  },
  product_clarity: {
    imageSrc: "/images/app-banners/pdp-v3.jpg",
    darkImageSrc: "/images/app-banners/pdp-user-dark.jpg",
    imageAlt: "Product page basics, benefits, and variants",
    accent: "product clarity",
    BadgeIcon: ClipboardList,
    titleLead: "Clarify the offer with",
    toneClass: "app-page-banner--pdp",
  },
  product_education: {
    imageSrc: "/images/app-banners/pdp-v3.jpg",
    darkImageSrc: "/images/app-banners/pdp-user-dark.jpg",
    imageAlt: "FAQ, comparison, and how-to-use sections",
    accent: "product education",
    BadgeIcon: ClipboardList,
    titleLead: "Educate buyers with",
    toneClass: "app-page-banner--pdp",
  },
  discovery: {
    imageSrc: "/images/app-banners/cart-v3.jpg",
    darkImageSrc: "/images/app-banners/cart-user-dark.jpg",
    imageAlt: "Related products and wishlist controls",
    accent: "discovery",
    BadgeIcon: ShoppingCart,
    titleLead: "Grow basket size with",
    toneClass: "app-page-banner--cart",
  },
  checkout_ease: {
    imageSrc: "/images/app-banners/cart-v3.jpg",
    darkImageSrc: "/images/app-banners/cart-user-dark.jpg",
    imageAlt: "Cart layout and express pay wallets",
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
      label: formatAuditNarrative(point.label),
      present,
      description: formatAuditNarrative(point.description),
      marks: point.marks,
      finding_code: present ? null : `missing_${point.code}`,
      detail: present
        ? null
        : formatAuditNarrative(
            detailByCode.get(point.code) ?? point.description,
          ),
    };
  });
}

function codeFromFinding(raw: string): string | null {
  const code = raw.trim();
  if (!code) return null;
  if (code.startsWith("missing_")) return code.slice("missing_".length);
  return code;
}

type CategoryTheme = {
  rail: string;
  glow: string;
  chip: string;
  chipText: string;
  tabActive: string;
  tabHover: string;
  dot: string;
  bar: string;
  ring: string;
};

const URGENCY_THEME: CategoryTheme = {
  rail: "bg-[#e11d48]",
  glow: "bg-[#e11d48]/12 dark:bg-[#e11d48]/20",
  chip: "border-[#fecdd3] bg-[#fff1f2] dark:border-[#5c2433] dark:bg-[#2a1218]",
  chipText: "text-[#be123c] dark:text-[#fda4af]",
  tabActive:
    "border-[#fecdd3] bg-[#fff1f2] text-[#9f1239] shadow-sm dark:border-[#5c2433] dark:bg-[#2a1218] dark:text-[#fecdd3] dark:shadow-none",
  tabHover:
    "hover:border-[#fda4af] hover:bg-[#fff1f2]/80 hover:shadow-[0_16px_36px_rgba(225,29,72,0.16)] dark:hover:border-[#9f1239]/70 dark:hover:bg-[#2a1218]/90 dark:hover:shadow-[0_18px_40px_rgba(225,29,72,0.22)]",
  dot: "bg-[#e11d48]",
  bar: "bg-[#e11d48]",
  ring: "ring-[#fecdd3] dark:ring-[#5c2433]",
};
const TRUST_THEME: CategoryTheme = {
  rail: "bg-[#2563eb]",
  glow: "bg-[#2563eb]/12 dark:bg-[#2563eb]/20",
  chip: "border-[#bfdbfe] bg-[#eff6ff] dark:border-[#1e3a5f] dark:bg-[#0f1c33]",
  chipText: "text-[#1d4ed8] dark:text-[#93c5fd]",
  tabActive:
    "border-[#bfdbfe] bg-[#eff6ff] text-[#1e3a8a] shadow-sm dark:border-[#1e3a5f] dark:bg-[#0f1c33] dark:text-[#bfdbfe] dark:shadow-none",
  tabHover:
    "hover:border-[#93c5fd] hover:bg-[#eff6ff]/80 hover:shadow-[0_16px_36px_rgba(37,99,235,0.16)] dark:hover:border-[#2563eb]/65 dark:hover:bg-[#0f1c33]/95 dark:hover:shadow-[0_18px_40px_rgba(37,99,235,0.22)]",
  dot: "bg-[#2563eb]",
  bar: "bg-[#2563eb]",
  ring: "ring-[#bfdbfe] dark:ring-[#1e3a5f]",
};
const PDP_THEME: CategoryTheme = {
  rail: "bg-[#84cc16]",
  glow: "bg-[#c4f542]/25",
  chip: "border-[#d9f99d] bg-[#f7fee7] dark:border-[#3d4f22] dark:bg-[#1a220f]",
  chipText: "text-[#3f6212] dark:text-[#d9f99d]",
  tabActive:
    "border-[#d9f99d] bg-[#f7fee7] text-[#365314] shadow-sm dark:border-[#3d4f22] dark:bg-[#1a220f] dark:text-[#d9f99d] dark:shadow-none",
  tabHover:
    "hover:border-[#c4f542] hover:bg-[#f7fee7]/85 hover:shadow-[0_16px_36px_rgba(196,245,66,0.2)] dark:hover:border-[#84cc16]/70 dark:hover:bg-[#1a220f]/95 dark:hover:shadow-[0_18px_40px_rgba(196,245,66,0.18)]",
  dot: "bg-[#65a30d]",
  bar: "bg-[#84cc16]",
  ring: "ring-[#d9f99d] dark:ring-[#3d4f22]",
};
const CART_THEME: CategoryTheme = {
  rail: "bg-[#4d7c0f]",
  glow: "bg-[#4d7c0f]/14 dark:bg-[#4d7c0f]/25",
  chip: "border-[#d9f99d] bg-[#f7fee7] dark:border-[#3d4f22] dark:bg-[#161d0e]",
  chipText: "text-[#3f6212] dark:text-[#d9f99d]",
  tabActive:
    "border-[#bef264] bg-[#ecfccb] text-[#365314] shadow-sm dark:border-[#3d4f22] dark:bg-[#161d0e] dark:text-[#d9f99d] dark:shadow-none",
  tabHover:
    "hover:border-[#a3e635] hover:bg-[#ecfccb]/85 hover:shadow-[0_16px_36px_rgba(77,124,15,0.18)] dark:hover:border-[#4d7c0f]/75 dark:hover:bg-[#161d0e]/95 dark:hover:shadow-[0_18px_40px_rgba(77,124,15,0.22)]",
  dot: "bg-[#4d7c0f]",
  bar: "bg-[#4d7c0f]",
  ring: "ring-[#d9f99d] dark:ring-[#3d4f22]",
};

const CATEGORY_THEME: Record<string, CategoryTheme> = {
  sale_urgency: URGENCY_THEME,
  stock_pressure: URGENCY_THEME,
  buy_bar: URGENCY_THEME,
  social_proof: TRUST_THEME,
  brand_trust: TRUST_THEME,
  product_clarity: PDP_THEME,
  product_education: PDP_THEME,
  discovery: CART_THEME,
  checkout_ease: CART_THEME,
};

function themeFor(key: string): CategoryTheme {
  return (
    CATEGORY_THEME[key] ?? {
      rail: "bg-[#111111]",
      glow: "bg-[#c4f542]/15",
      chip: "border-[#e5e7eb] bg-[#f4f5f3]",
      chipText: "text-[#111111]",
      tabActive: "border-[#111111] bg-[#111111] text-[#c4f542] shadow-sm",
      tabHover:
        "hover:border-[#c4f542]/55 hover:shadow-[0_16px_36px_rgba(196,245,66,0.14)]",
      dot: "bg-[#111111]",
      bar: "bg-[#111111]",
      ring: "ring-[#e5e7eb]",
    }
  );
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
  const [findingsView, setFindingsView] = useState<ItemViewMode>("list");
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
  const theme = themeFor(category);
  const missingCount = Math.max(totalCount - presentCount, 0);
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
      title={
        report?.label
          ? formatAuditNarrative(report.label)
          : formatAuditNarrative("Category report")
      }
      description={
        preview?.description
          ? formatCategoryPreviewList(preview.description)
          : formatAuditNarrative("Shopify checklist group score")
      }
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
            badge={formatAuditNarrative(report.label)}
            BadgeIcon={BannerBadgeIcon}
            title={
              <>
                {formatAuditNarrative(banner.titleLead)}{" "}
                <BannerAccent>{formatAuditNarrative(banner.accent)}</BannerAccent>
              </>
            }
            description={
              preview?.description
                ? formatCategoryPreviewList(preview.description)
                : formatAuditNarrative(
                    report.how_scored ??
                      "Shopify checklist group score and missing features.",
                  )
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
              "group/category-score relative overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white shadow-[0_12px_32px_rgba(17,17,17,0.05)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/35 hover:shadow-[0_16px_36px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)] dark:hover:border-[#c4f542]/30 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
            )}
          >
            <div
              className={cn(
                "pointer-events-none absolute -right-16 top-0 h-40 w-40 rounded-full blur-3xl",
                theme.glow,
              )}
              aria-hidden
            />
            <div className="relative grid gap-4 p-3.5 sm:gap-5 sm:p-5 lg:grid-cols-[auto_minmax(0,1fr)_minmax(11rem,14rem)] lg:items-center lg:gap-6 lg:p-5">
              <div
                className={cn(
                  "mx-auto flex w-fit flex-col items-center rounded-[10px] border px-4 py-3 transition-[transform,box-shadow,border-color] duration-300 group-hover/category-score:scale-[1.02] group-hover/category-score:shadow-md sm:mx-0",
                  theme.chip,
                )}
              >
                <HealthRing
                  value={score}
                  size={108}
                  label="Score"
                  onDark={colorMode === "dark"}
                />
                <p
                  className={cn(
                    "mt-1 text-[10px] font-bold tracking-[0.08em]",
                    theme.chipText,
                  )}
                >
                  {formatAuditNarrative(report.label)}
                </p>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#111111] text-[#c4f542] transition-transform duration-300 group-hover/category-score:scale-110">
                    <BannerBadgeIcon className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                      {formatAuditNarrative("How this group scores")}
                    </p>
                    <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                      {presentCount} Present · {missingCount} Missing · Weight{" "}
                      {(report.weight * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#6b7280] line-clamp-3 dark:text-[#a1a1aa] sm:line-clamp-4">
                  {formatAuditNarrative(report.how_scored)}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-[width,box-shadow] duration-700 group-hover/category-score:shadow-[0_0_12px_rgba(196,245,66,0.35)]",
                        theme.bar,
                      )}
                      style={{ width: `${Math.min(scoreBar, 100)}%` }}
                    />
                  </div>
                  <span className={cn("shrink-0 text-sm font-bold tabular-nums", theme.chipText)}>
                    {score == null ? "—" : `${score}%`}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-[#9ca3af] dark:text-[#a1a1aa]">
                  Formula {report.formula_version}
                </p>
              </div>

              <ul className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 lg:grid-cols-1">
                <li
                  className={cn(
                    "group flex min-w-0 items-center gap-2.5 rounded-[10px] border px-3 py-2.5 transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:shadow-[0_8px_20px_rgba(17,17,17,0.08)] dark:hover:border-[#c4f542]/35 dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.4)]",
                    theme.chip,
                  )}
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#ffffff] text-[#1c1c1c] shadow-sm transition-transform duration-300 group-hover:scale-105 dark:bg-[#0a0a0a] dark:text-[#f4f4f5] dark:shadow-none">
                    <Layers className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b7280] dark:text-[#a1a1aa]">
                      Weight
                    </p>
                    <p className={cn("text-lg font-semibold tabular-nums", theme.chipText)}>
                      {(report.weight * 100).toFixed(0)}%
                    </p>
                  </div>
                </li>
                <li className="group flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:bg-[#fcfef6] hover:shadow-[0_8px_20px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#141416] dark:hover:border-[#c4f542]/35 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.4)]">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#111111] text-[#c4f542] transition-transform duration-300 group-hover:scale-105">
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
                <li className="group flex min-w-0 items-center gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-[#f9faf8] px-3 py-2.5 transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/40 hover:bg-[#fcfef6] hover:shadow-[0_8px_20px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#141416] dark:hover:border-[#c4f542]/35 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.4)]">
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] transition-transform duration-300 group-hover:scale-105",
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
            className="dash-in dash-d1 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
            aria-label="Category groups"
          >
            {AUDIT_CATEGORIES.map((item) => {
              const active = item.key === category;
              const itemTheme = themeFor(item.key);
              const itemPreview = AUDIT_CATEGORY_PREVIEWS.find((p) => p.key === item.key);
              const bannerMeta = CATEGORY_BANNER[item.key];
              const Icon = bannerMeta?.BadgeIcon ?? Layers;
              return (
                <Link
                  key={item.key}
                  href={categoryPath(auditId, item.key)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex min-h-[5.75rem] flex-col justify-between overflow-hidden rounded-[12px] border px-3.5 py-3.5 sm:min-h-[6.25rem] sm:px-4 sm:py-4",
                    "transition-[transform,border-color,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    "hover:-translate-y-1.5 hover:scale-[1.015]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/55 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0a0a0a]",
                    active
                      ? cn(
                          "shadow-[0_10px_28px_rgba(17,17,17,0.08)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.35)]",
                          "hover:shadow-[0_18px_40px_rgba(17,17,17,0.12)] dark:hover:shadow-[0_20px_44px_rgba(0,0,0,0.45)]",
                          itemTheme.tabActive,
                        )
                      : cn(
                          "border-[#e5e7eb] bg-white text-[#111111] shadow-sm dark:border-[#333338] dark:bg-[#171717] dark:text-[#fafafa] dark:shadow-none",
                          itemTheme.tabHover,
                        ),
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none absolute -right-4 -top-5 h-20 w-20 rounded-full blur-2xl transition-all duration-500",
                      itemTheme.glow,
                      active
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-75 group-hover:opacity-90 group-hover:scale-110",
                    )}
                    aria-hidden
                  />
                  <span
                    className={cn(
                      "pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100",
                      itemTheme.rail,
                      active && "scale-x-100",
                    )}
                    aria-hidden
                  />
                  <div className="relative flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-all duration-300",
                        active
                          ? "bg-[#c4f542] text-[#0a0a0a] shadow-[0_6px_14px_rgba(196,245,66,0.35)]"
                          : cn(
                              "border border-[#e5e7eb] bg-[#f4f5f3] text-[#111111] dark:border-[#3f3f46] dark:bg-[#0a0a0a] dark:text-[#fafafa]",
                              "group-hover:border-transparent group-hover:bg-[#c4f542] group-hover:text-[#0a0a0a] group-hover:shadow-[0_6px_14px_rgba(196,245,66,0.35)] group-hover:scale-105",
                            ),
                      )}
                      aria-hidden
                    >
                      <Icon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-3" {...lucideDefaults} />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums tracking-wide transition-colors duration-300",
                        active
                          ? "bg-[#0a0a0a]/90 text-[#c4f542] dark:bg-[#0a0a0a] dark:text-[#c4f542]"
                          : "bg-[#f4f5f3] text-[#6b7280] group-hover:bg-[#0a0a0a] group-hover:text-[#c4f542] dark:bg-[#27272a] dark:text-[#a1a1aa] dark:group-hover:bg-[#0a0a0a] dark:group-hover:text-[#c4f542]",
                      )}
                    >
                      {itemPreview?.weight ?? "—"}
                    </span>
                  </div>
                  <div className="relative mt-3 min-w-0 pb-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125",
                          itemTheme.dot,
                        )}
                        aria-hidden
                      />
                      <p className="truncate text-sm font-semibold tracking-tight transition-colors">
                        {formatAuditNarrative(item.label)}
                      </p>
                    </div>
                    <p
                      className={cn(
                        "mt-1 line-clamp-2 text-[11px] leading-4 transition-colors duration-300",
                        active
                          ? "opacity-80"
                          : "text-[#6b7280] group-hover:text-[#52525b] dark:text-[#a1a1aa] dark:group-hover:text-[#d4d4d8]",
                      )}
                    >
                      {active
                        ? formatAuditNarrative("Viewing this group")
                        : itemPreview?.description
                          ? formatCategoryPreviewList(itemPreview.description)
                          : formatAuditNarrative("Open checklist group")}
                    </p>
                  </div>
                </Link>
              );
            })}
          </nav>

          <section className="app-lower-surface dash-in dash-d2 group/conversion-checklist p-5 sm:p-6 transition-[transform,box-shadow,border-color] duration-300 hover:border-[#c4f542]/25 hover:shadow-[0_16px_36px_rgba(17,17,17,0.06)] dark:hover:border-[#c4f542]/20 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e5e7eb] pb-4 transition-colors duration-300 group-hover/conversion-checklist:border-[#c4f542]/20 dark:border-[#333338] dark:group-hover/conversion-checklist:border-[#c4f542]/15">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542] transition-transform duration-300 group-hover/conversion-checklist:scale-110">
                  <ClipboardList className="h-4 w-4" {...lucideDefaults} />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[#111111]">
                    {formatAuditNarrative("Conversion checklist")}
                  </h2>
                  <p className="text-xs text-[#6b7280]">
                    {formatAuditNarrative(
                      "Present vs Missing · Example mocks on each row",
                    )}
                  </p>
                </div>
              </div>
              <p className="rounded-full bg-[#f4f5f3] px-3 py-1 text-xs font-semibold tabular-nums text-[#1c1c1c] transition-[background-color,box-shadow] duration-300 group-hover/conversion-checklist:bg-[#eef6c4]/80 group-hover/conversion-checklist:shadow-[0_2px_10px_rgba(196,245,66,0.15)] dark:bg-[#27272a] dark:text-[#f4f4f5] dark:group-hover/conversion-checklist:bg-[#2a3218]">
                {presentCount}/{totalCount} Present
              </p>
            </div>
            <div className="mt-5">
              <ChecklistPanel
                items={checklist}
                presentCount={presentCount}
                totalCount={totalCount}
                showSummary={false}
              />
            </div>
          </section>

          <section className="app-lower-surface dash-in dash-d3 group/missing-findings p-5 sm:p-6 transition-[transform,box-shadow,border-color] duration-300 hover:border-[#c4f542]/25 hover:shadow-[0_16px_36px_rgba(17,17,17,0.06)] dark:hover:border-[#c4f542]/20 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#111111] transition-transform duration-300 group-hover/missing-findings:scale-110 dark:text-[#fafafa]" {...lucideDefaults} />
                <h2 className="text-base font-semibold text-[#111111]">
                  {formatAuditNarrative(
                    `Missing findings (${report.findings_total})`,
                  )}
                </h2>
              </div>
              {report.findings.length > 0 ? (
                <ItemViewToggle mode={findingsView} onChange={setFindingsView} />
              ) : null}
            </div>
            <p className="mt-1 text-sm text-[#6b7280] transition-colors duration-300 group-hover/missing-findings:text-[#52525b] dark:text-[#a1a1aa] dark:group-hover/missing-findings:text-[#d4d4d8]">
              {formatAuditNarrative("Only gaps detected in this group.")}
            </p>
            {report.findings.length === 0 ? (
              <p className="mt-4 rounded-[10px] border border-dashed border-[#c4f542]/40 bg-[#eef6c4]/30 px-4 py-6 text-center text-sm text-[#3f6212] transition-[border-color,background-color,box-shadow] duration-300 hover:border-[#c4f542]/55 hover:bg-[#eef6c4]/50 hover:shadow-[0_8px_24px_rgba(196,245,66,0.12)] dark:!border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.08)] dark:!text-[#d9f99d] dark:hover:border-[rgba(196,245,66,0.45)] dark:hover:bg-[rgba(196,245,66,0.12)] dark:hover:shadow-[0_10px_28px_rgba(196,245,66,0.08)]">
                {formatAuditNarrative(
                  "All checklist points present in this group.",
                )}
              </p>
            ) : findingsView === "list" ? (
              <ul className="mt-5 overflow-hidden rounded-[14px] border border-[#e8ebe4] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#c4f542]/30 hover:shadow-[0_8px_24px_rgba(17,17,17,0.06)] dark:border-[#2a2a2a] dark:bg-[#141414] dark:hover:border-[#c4f542]/25 dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
                {report.findings.map((finding) => {
                  const checklistCode = codeFromFinding(finding.code);
                  return (
                    <li
                      key={finding.id}
                      className="group flex flex-col items-start gap-3 border-b border-[#f3f4f6] px-4 py-3.5 transition-[background-color] duration-300 last:border-b-0 hover:bg-[#fff7ed]/60 dark:border-[#27272a] dark:hover:bg-[#1f1714] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                              {checklistCodeToLabel(checklistCode)}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#9a3412] dark:text-[#fafafa] dark:group-hover:text-[#fdba74]">
                          {formatAuditNarrative(finding.title)}
                        </h3>
                        {finding.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
                            {formatAuditNarrative(finding.detail)}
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
                      className="group flex h-full flex-col rounded-[10px] border border-[#e8ebe4] bg-white transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)] dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[#c4f542]/35 dark:hover:bg-[#1a1c1a] dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
                    >
                      <div className="flex h-full flex-col p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <ImpactLevelBadge label={finding.severity} surface="tinted" />
                          {checklistCode ? (
                            <span className="inline-flex items-center rounded-md border border-[#e5e7eb] bg-[#f9faf8] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416] dark:!text-[#d4d4d8]">
                              {checklistCodeToLabel(checklistCode)}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-sm font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover:text-[#9a3412] dark:text-[#fafafa] dark:group-hover:text-[#fdba74]">
                          {formatAuditNarrative(finding.title)}
                        </h3>
                        {finding.detail ? (
                          <p className="mt-2 flex-1 text-xs leading-relaxed text-[#6b7280]">
                            {formatAuditNarrative(finding.detail)}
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
