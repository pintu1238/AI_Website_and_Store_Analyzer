"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarClock,
  FileSearch,
  Layers,
  ListChecks,
  RefreshCw,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Button } from "@/components/ui/Button";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { type ChecklistGroup } from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { ChecklistGroupMatrixCard } from "@/components/scanner/ChecklistGroupMatrixCard";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { cn } from "@/lib/utils";

const reportDeliverables = [
  {
    title: "Overall checklist score",
    body: "Single 0–100 score from all 21 weighted pass/fail detectors on the crawl.",
    Icon: BarChart3,
  },
  {
    title: "Four category scores",
    body: "Nine checklist groups — each with its own breakdown and weight.",
    Icon: Layers,
  },
  {
    title: "Page coverage",
    body: "Home, product, and cart URLs discovered and fetched where publicly available.",
    Icon: FileSearch,
  },
  {
    title: "Missing features list",
    body: "Every failed checklist item with severity and short merchandising context.",
    Icon: ListChecks,
  },
  {
    title: "Fix hints",
    body: "Actionable copy per item so dev and growth know what to add in theme or apps.",
    Icon: Wrench,
  },
  {
    title: "Workspace history",
    body: "Compare the same store over time from History after theme or campaign changes.",
    Icon: RefreshCw,
  },
] as const;

const rescanMoments = [
  {
    title: "After a theme push",
    body: "OS 2.0 updates often move PDP blocks, trust badges, or cart drawers.",
  },
  {
    title: "Before a major sale",
    body: "Verify countdowns, low-stock urgency, and offer sections are live.",
  },
  {
    title: "Quarterly on top SKUs",
    body: "Re-run hero PDPs and cart after merchandising or app changes.",
  },
  {
    title: "After fixing gaps",
    body: "Rescan to confirm checklist items flipped from missing to present.",
  },
] as const;

const scannerFaqs = [
  {
    question: "Is this different from the marketing tools page?",
    answer:
      "Yes. The store scanner runs the full Shopify conversion checklist across multiple templates. Tools like Search Visibility or Performance check one public URL at a time for that module only.",
  },
  {
    question: "Does my store need to be on a .myshopify.com domain?",
    answer:
      "No. Custom domains work as long as the storefront is publicly reachable without a password.",
  },
  {
    question: "Can I scan a development or password-protected shop?",
    answer:
      "Not in V1. The crawler must fetch pages like a normal visitor. Open a temporary public preview or use a live storefront.",
  },
  {
    question: "How long does a scan take?",
    answer:
      "Most runs finish in a few minutes depending on page count and response times. Progress updates live until the report is ready.",
  },
  {
    question: "What if I scan the same URL again?",
    answer:
      "Each run creates a new audit in History. Saved stores let you rescan faster from this page or Websites.",
  },
  {
    question: "Is the score a legal or Shopify certification?",
    answer:
      "No. It is a diagnostic checklist snapshot to prioritize merchandising and theme work — not official compliance.",
  },
];

const GROUP_ORDER: ChecklistGroup[] = [
  "sale_urgency",
  "stock_pressure",
  "buy_bar",
  "social_proof",
  "brand_trust",
  "product_clarity",
  "product_education",
  "discovery",
  "checkout_ease",
];

export function ScannerPageLowerSections() {
  return (
    <div className="mt-8 space-y-8 pb-4">
      <section
        className={cn(
          "dash-in rounded-[10px] border-0 bg-white px-5 py-8 shadow-sm dark:bg-[#171717] sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-report-heading"
      >
        <p className={scannerTheme.eyebrow}>{toHeadingCase("Deliverables")}</p>
        <h2
          id="scanner-report-heading"
          className={cn("mt-1 text-2xl tracking-tight sm:text-[1.65rem]", scannerTheme.title)}
        >
          {toHeadingCase("What you get in every store report")}
        </h2>
        <p className={cn("mt-3 max-w-2xl text-sm leading-6", scannerTheme.body)}>
          After progress completes, open the audit overview, drill into categories, or jump to
          individual checklist codes. Everything below is included in a standard scan.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reportDeliverables.map(({ title, body, Icon }) => (
            <ReportCard key={title} title={title} body={body} Icon={Icon} />
          ))}
        </div>
      </section>

      <section
        className={cn(
          "dash-in rounded-[10px] border-0 bg-white px-5 py-8 shadow-sm dark:bg-[#171717] sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-full-checklist-heading"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={scannerTheme.eyebrow}>{toHeadingCase("Full matrix")}</p>
            <h2
              id="scanner-full-checklist-heading"
              className={cn("mt-1 text-2xl tracking-tight", scannerTheme.title)}
            >
              {toHeadingCase("All checklist detectors")}
            </h2>
            <p className={cn("mt-2 max-w-xl text-sm leading-6", scannerTheme.body)}>
              Equal marks per item — your score is the share of checks present on the crawled
              templates. Expand any group in the sidebar while you scan; the full list lives here too.
            </p>
          </div>
          <ShoppingBag className="hidden h-10 w-10 text-[#637a1c]/25 sm:block" {...lucideDefaults} />
        </div>
        <div className="mt-8 grid auto-rows-fr gap-5 lg:grid-cols-2 lg:items-stretch">
          {GROUP_ORDER.map((groupKey) => {
            const meta = AUDIT_CATEGORY_PREVIEWS.find((g) => g.key === groupKey);
            return (
              <ChecklistGroupMatrixCard key={groupKey} groupKey={groupKey} meta={meta} />
            );
          })}
        </div>
      </section>

      <section
        className={cn(
          "dash-in rounded-[10px] border-0 bg-white px-5 py-8 shadow-sm dark:bg-[#171717] sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-vs-tools-heading"
      >
        <p className={cn(scannerTheme.eyebrow, "normal-case tracking-normal")}>
          {toHeadingCase("Compare")}
        </p>
        <h2 id="scanner-vs-tools-heading" className={cn("mt-1 text-2xl", scannerTheme.title)}>
          {toHeadingCase("Store scanner vs single-page tools")}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7280]">
          {toHeadingCase(
            "Use the scanner for holistic Shopify conversion readiness. Use marketing tools when you only need one URL diagnosed for search, speed, accessibility, or UX.",
          )}
        </p>
        <div className="mt-6 overflow-x-auto rounded-[10px] border-0 bg-[#fafaf9]">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#c4f542]/35 bg-white">
                <th className={cn("px-4 py-3", scannerTheme.title)}>{toHeadingCase("Capability")}</th>
                <th className={cn("px-4 py-3", scannerTheme.title)}>{toHeadingCase("Store scanner")}</th>
                <th className={cn("px-4 py-3", scannerTheme.title)}>{toHeadingCase("Marketing tools")}</th>
              </tr>
            </thead>
            <tbody className={scannerTheme.body}>
              {[
                ["Scope", "Multi-page storefront crawl", "One URL per run"],
                ["Focus", "21 conversion checklist items", "Module-specific (SEO, CWV, etc.)"],
                ["Best for", "Shopify merchandising & theme QA", "Quick landing / PDP spot checks"],
                ["Output", "Weighted score + category reports", "Module score + issues"],
                ["Workspace", "History & saved stores", "Same account, separate runs"],
              ].map(([cap, scanner, tools]) => (
                <tr key={cap} className="border-b border-[#e5e7eb] bg-white last:border-0">
                  <td className={cn("px-4 py-3 font-medium", scannerTheme.title)}>{toHeadingCase(cap)}</td>
                  <td className="px-4 py-3">{toHeadingCase(scanner)}</td>
                  <td className="px-4 py-3">{toHeadingCase(tools)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={cn(
          "dash-in rounded-[10px] border-0 bg-white px-5 py-8 shadow-sm dark:bg-[#171717] sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-rescan-heading"
      >
        <div className="flex items-start gap-3">
          <span className={cn("h-11 w-11 shrink-0", scannerTheme.iconBadge)}>
            <CalendarClock className="h-5 w-5" {...lucideDefaults} />
          </span>
          <div>
            <h2 id="scanner-rescan-heading" className={cn("text-xl sm:text-2xl", scannerTheme.title)}>
              {toHeadingCase("When to run another scan")}
            </h2>
            <p className={cn("mt-2 max-w-2xl text-sm leading-6", scannerTheme.body)}>
              {toHeadingCase(
                "Stores change constantly. Book these moments so scores reflect what shoppers actually see.",
              )}
            </p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rescanMoments.map((item) => (
            <div
              key={item.title}
              className="rounded-[10px] border-0 bg-[#fafaf9] px-4 py-4 transition-colors hover:bg-[#eef6c4]/50"
            >
              <h3 className={cn("text-sm", scannerTheme.title)}>{toHeadingCase(item.title)}</h3>
              <p className={cn("mt-2 text-sm leading-6", scannerTheme.body)}>
                {toHeadingCase(item.body)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        className={cn(
          "dash-in rounded-[10px] border-0 bg-white px-5 py-8 shadow-sm dark:bg-[#171717] sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-faq-heading"
      >
        <div className="mb-6 max-w-2xl">
          <p className={scannerTheme.eyebrow}>Support</p>
          <h2 id="scanner-faq-heading" className={cn("mt-1 text-2xl", scannerTheme.title)}>
            {toHeadingCase("Scanner FAQ")}
          </h2>
          <p className={cn("mt-2 text-sm", scannerTheme.body)}>
            Common questions about URLs, timing, and how this differs from the tools directory.
          </p>
        </div>
        <FaqAccordion items={scannerFaqs} id="scanner-faq" className="border-0" />
      </section>

      <section
        className={cn(
          "dash-in rounded-[10px] border-0 bg-white px-6 py-8 shadow-sm dark:bg-[#171717] sm:px-10 sm:py-9",
        )}
      >
        <h2 className={cn("text-lg", scannerTheme.title)}>
          {toHeadingCase("Keep momentum after the first scan")}
        </h2>
        <p className={cn("mt-2 max-w-xl text-sm leading-6", scannerTheme.body)}>
          Pin frequent storefronts, compare runs in History, or spot-check a single landing page with
          marketing tools.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href={ROUTES.history} size="md">
            Open history
          </Button>
          <Button href={ROUTES.websites} variant="secondary" size="md">
            Saved stores
          </Button>
          <Button href={ROUTES.dashboard} variant="secondary" size="md">
            Dashboard
          </Button>
        </div>
      </section>
    </div>
  );
}

function ReportCard({
  title,
  body,
  Icon,
}: {
  title: string;
  body: string;
  Icon: LucideIcon;
}) {
  return (
    <article
      className={cn(
        "group rounded-[10px] border-0 bg-[#fafaf9] p-5 transition-[transform,box-shadow,background-color] duration-300",
        "hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_28px_rgba(17,17,17,0.06)]",
        "dark:bg-[#141416] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.35)]",
      )}
    >
      <span
        className={cn(
          "h-10 w-10 transition-transform duration-300 group-hover:scale-105",
          scannerTheme.iconBadge,
        )}
      >
        <Icon className="h-5 w-5" {...lucideDefaults} />
      </span>
      <h3 className={cn("mt-4 text-sm", scannerTheme.title)}>{toHeadingCase(title)}</h3>
      <p className={cn("mt-2 text-sm leading-6", scannerTheme.body)}>{body}</p>
    </article>
  );
}
