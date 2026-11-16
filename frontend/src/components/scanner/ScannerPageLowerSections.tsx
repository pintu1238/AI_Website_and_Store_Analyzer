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
          "group/deliverables dash-in rounded-[10px] border border-transparent bg-white px-5 py-8 shadow-sm",
          "transition-[border-color,box-shadow] duration-300",
          "hover:border-[#c4f542]/20 hover:shadow-[0_14px_36px_rgba(17,17,17,0.06)]",
          "dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.42)]",
          "sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-report-heading"
      >
        <p
          className={cn(
            scannerTheme.eyebrow,
            "transition-colors duration-300 group-hover/deliverables:text-[#637a1c] dark:group-hover/deliverables:text-[#c4f542]",
          )}
        >
          {toHeadingCase("Deliverables")}
        </p>
        <h2
          id="scanner-report-heading"
          className={cn(
            "mt-1 text-2xl tracking-tight transition-colors duration-300 sm:text-[1.65rem]",
            scannerTheme.title,
            "group-hover/deliverables:text-[#3f6212] dark:group-hover/deliverables:text-[#e8ff9a]",
          )}
        >
          {toHeadingCase("What you get in every store report")}
        </h2>
        <p
          className={cn(
            "mt-3 max-w-2xl rounded-lg text-sm leading-6 transition-colors duration-300",
            scannerTheme.body,
            "group-hover/deliverables:text-[#4b5563] dark:group-hover/deliverables:text-[#e4e4e7]",
          )}
        >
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
          "group/compare dash-in rounded-[10px] border border-transparent bg-white px-5 py-8 shadow-sm",
          "transition-[border-color,box-shadow] duration-300",
          "hover:border-[#c4f542]/20 hover:shadow-[0_14px_36px_rgba(17,17,17,0.06)]",
          "dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.42)]",
          "sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-vs-tools-heading"
      >
        <p
          className={cn(
            scannerTheme.eyebrow,
            "normal-case tracking-normal transition-colors duration-300",
            "group-hover/compare:text-[#637a1c] dark:group-hover/compare:text-[#c4f542]",
          )}
        >
          {toHeadingCase("Compare")}
        </p>
        <h2
          id="scanner-vs-tools-heading"
          className={cn(
            "mt-1 text-2xl transition-colors duration-300",
            scannerTheme.title,
            "group-hover/compare:text-[#3f6212] dark:group-hover/compare:text-[#e8ff9a]",
          )}
        >
          {toHeadingCase("Store scanner vs single-page tools")}
        </h2>
        <p
          className={cn(
            "mt-2 max-w-2xl text-sm leading-6 transition-colors duration-300",
            scannerTheme.body,
            "group-hover/compare:text-[#4b5563] dark:group-hover/compare:text-[#e4e4e7]",
          )}
        >
          {toHeadingCase(
            "Use the scanner for holistic Shopify conversion readiness. Use marketing tools when you only need one URL diagnosed for search, speed, accessibility, or UX.",
          )}
        </p>
        <div
          className={cn(
            "group/compare-table mt-6 overflow-x-auto rounded-[10px] border border-transparent bg-[#fafaf9]",
            "transition-all duration-300",
            "hover:border-[#c4f542]/25 hover:shadow-[inset_0_1px_0_rgba(196,245,66,0.2),0_10px_28px_rgba(17,17,17,0.06)]",
            "dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.2)]",
            "dark:hover:shadow-[inset_0_1px_0_rgba(196,245,66,0.12),0_12px_32px_rgba(0,0,0,0.35)]",
          )}
        >
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#c4f542]/35 bg-white transition-colors duration-300 hover:bg-[#fcfef6] dark:border-[rgba(196,245,66,0.25)] dark:bg-[#1a1c1a] dark:hover:bg-[#1f2218]">
                <th
                  className={cn(
                    "px-4 py-3 transition-colors duration-300",
                    scannerTheme.title,
                    "hover:text-[#3f6212] dark:hover:text-[#c4f542]",
                  )}
                >
                  {toHeadingCase("Capability")}
                </th>
                <th
                  className={cn(
                    "px-4 py-3 transition-all duration-300",
                    scannerTheme.title,
                    "hover:bg-[#eef6c4]/50 hover:text-[#3f6212] dark:hover:bg-[#2a3218]/60 dark:hover:text-[#e8ff9a]",
                  )}
                >
                  {toHeadingCase("Store scanner")}
                </th>
                <th
                  className={cn(
                    "px-4 py-3 transition-all duration-300",
                    scannerTheme.title,
                    "hover:bg-[#eff6ff]/80 hover:text-[#1d4ed8] dark:hover:bg-[#1e2433] dark:hover:text-[#93c5fd]",
                  )}
                >
                  {toHeadingCase("Marketing tools")}
                </th>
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
                <tr
                  key={cap}
                  className={cn(
                    "group/compare-row border-b border-[#e5e7eb] bg-white transition-all duration-300 last:border-0",
                    "hover:bg-[#fcfef6] hover:shadow-[inset_3px_0_0_#c4f542]",
                    "dark:border-[#2a2a2a] dark:bg-[#171717] dark:hover:bg-[#1a1c1a]",
                    "dark:hover:shadow-[inset_3px_0_0_rgba(196,245,66,0.55)]",
                  )}
                >
                  <td
                    className={cn(
                      "px-4 py-3 font-medium transition-all duration-300",
                      scannerTheme.title,
                      "group-hover/compare-row:text-[#3f6212] dark:group-hover/compare-row:text-[#e8ff9a]",
                      "hover:bg-[#eef6c4]/40 dark:hover:bg-[#2a3218]/50",
                    )}
                  >
                    {toHeadingCase(cap)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 transition-all duration-300",
                      "group-hover/compare-row:text-[#111111] dark:group-hover/compare-row:text-[#fafafa]",
                      "hover:rounded-md hover:bg-[#eef6c4]/55 hover:px-3 hover:text-[#3f6212] hover:shadow-[inset_0_0_0_1px_rgba(196,245,66,0.25)]",
                      "dark:hover:bg-[#2a3218]/70 dark:hover:text-[#c4f542]",
                    )}
                  >
                    {toHeadingCase(scanner)}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 transition-all duration-300",
                      "group-hover/compare-row:text-[#374151] dark:group-hover/compare-row:text-[#d4d4d8]",
                      "hover:rounded-md hover:bg-[#eff6ff]/70 hover:px-3 hover:text-[#1d4ed8]",
                      "dark:hover:bg-[#1e2433]/80 dark:hover:text-[#93c5fd]",
                    )}
                  >
                    {toHeadingCase(tools)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        className={cn(
          "group/rescan dash-in rounded-[10px] border border-transparent bg-white px-5 py-8 shadow-sm",
          "transition-[border-color,box-shadow] duration-300",
          "hover:border-[#c4f542]/20 hover:shadow-[0_14px_36px_rgba(17,17,17,0.06)]",
          "dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.42)]",
          "sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-rescan-heading"
      >
        <div className="group/rescan-head flex items-start gap-3 rounded-lg px-1 py-1 transition-colors duration-300 group-hover/rescan:bg-[#fcfef6]/50 dark:group-hover/rescan:bg-[#1a1c1a]/40">
          <span
            className={cn(
              "inline-flex h-11 w-11 shrink-0 transition-all duration-300",
              scannerTheme.iconBadge,
              "group-hover/rescan:scale-110 group-hover/rescan:shadow-[0_6px_18px_rgba(196,245,66,0.35)]",
              "group-hover/rescan:ring-2 group-hover/rescan:ring-[#c4f542]/25",
              "hover:scale-[1.14] hover:rotate-3",
            )}
          >
            <CalendarClock
              className="h-5 w-5 transition-transform duration-300 group-hover/rescan:scale-105"
              {...lucideDefaults}
            />
          </span>
          <div>
            <h2
              id="scanner-rescan-heading"
              className={cn(
                "text-xl transition-colors duration-300 sm:text-2xl",
                scannerTheme.title,
                "group-hover/rescan:text-[#3f6212] dark:group-hover/rescan:text-[#e8ff9a]",
              )}
            >
              {toHeadingCase("When to run another scan")}
            </h2>
            <p
              className={cn(
                "mt-2 max-w-2xl text-sm leading-6 transition-colors duration-300",
                scannerTheme.body,
                "group-hover/rescan:text-[#4b5563] dark:group-hover/rescan:text-[#e4e4e7]",
              )}
            >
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
              className={cn(
                "group/rescan-card cursor-default rounded-[10px] border border-transparent bg-[#fafaf9] px-4 py-4",
                "shadow-[0_1px_0_rgba(17,17,17,0.03),0_8px_22px_rgba(17,17,17,0.04)]",
                "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                "hover:-translate-y-1 hover:border-[#c4f542]/35 hover:bg-white",
                "hover:shadow-[0_16px_36px_rgba(17,17,17,0.09),inset_0_1px_0_rgba(196,245,66,0.15)]",
                "dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a]",
                "dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.48)]",
              )}
            >
              <h3
                className={cn(
                  "text-sm transition-colors duration-300",
                  scannerTheme.title,
                  "group-hover/rescan-card:text-[#3f6212] dark:group-hover/rescan-card:text-[#e8ff9a]",
                )}
              >
                {toHeadingCase(item.title)}
              </h3>
              <p
                className={cn(
                  "mt-2 rounded-md px-1 py-0.5 text-sm leading-6 transition-all duration-300",
                  scannerTheme.body,
                  "group-hover/rescan-card:text-[#374151] dark:group-hover/rescan-card:text-[#d4d4d8]",
                  "hover:bg-[#eef6c4]/35 hover:text-[#111111] dark:hover:bg-[#2a3218]/55 dark:hover:text-[#fafafa]",
                )}
              >
                {toHeadingCase(item.body)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        className={cn(
          "group/faq-section dash-in rounded-[10px] border border-transparent bg-white px-5 py-8 shadow-sm",
          "transition-[border-color,box-shadow] duration-300",
          "hover:border-[#c4f542]/20 hover:shadow-[0_14px_36px_rgba(17,17,17,0.06)]",
          "dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.42)]",
          "sm:px-8 sm:py-10",
        )}
        aria-labelledby="scanner-faq-heading"
      >
        <div className="mb-6 max-w-2xl">
          <p
            className={cn(
              scannerTheme.eyebrow,
              "transition-colors duration-300 group-hover/faq-section:text-[#637a1c] dark:group-hover/faq-section:text-[#c4f542]",
            )}
          >
            Support
          </p>
          <h2
            id="scanner-faq-heading"
            className={cn(
              "mt-1 text-2xl transition-colors duration-300",
              scannerTheme.title,
              "group-hover/faq-section:text-[#3f6212] dark:group-hover/faq-section:text-[#e8ff9a]",
            )}
          >
            {toHeadingCase("Scanner FAQ")}
          </h2>
          <p
            className={cn(
              "mt-2 text-sm transition-colors duration-300",
              scannerTheme.body,
              "group-hover/faq-section:text-[#4b5563] dark:group-hover/faq-section:text-[#e4e4e7]",
            )}
          >
            Common questions about URLs, timing, and how this differs from the tools directory.
          </p>
        </div>
        <FaqAccordion items={scannerFaqs} id="scanner-faq" className="border-0" richHover />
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
        "group/deliverable cursor-default rounded-[10px] border border-transparent bg-[#fafaf9] p-5",
        "shadow-[0_1px_0_rgba(17,17,17,0.03),0_8px_22px_rgba(17,17,17,0.04)]",
        "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-1 hover:border-[#c4f542]/35 hover:bg-white",
        "hover:shadow-[0_16px_36px_rgba(17,17,17,0.09),inset_0_1px_0_rgba(196,245,66,0.15)]",
        "dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a]",
        "dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.48)]",
      )}
    >
      <span
        className={cn(
          "inline-flex h-10 w-10 transition-all duration-300",
          scannerTheme.iconBadge,
          "group-hover/deliverable:scale-110 group-hover/deliverable:shadow-[0_6px_18px_rgba(196,245,66,0.35)]",
          "group-hover/deliverable:ring-2 group-hover/deliverable:ring-[#c4f542]/25",
          "hover:scale-[1.14] hover:rotate-3",
        )}
      >
        <Icon
          className="h-5 w-5 transition-transform duration-300 group-hover/deliverable:scale-105"
          {...lucideDefaults}
        />
      </span>
      <h3
        className={cn(
          "mt-4 rounded-md text-sm transition-colors duration-300",
          scannerTheme.title,
          "group-hover/deliverable:text-[#3f6212] dark:group-hover/deliverable:text-[#e8ff9a]",
        )}
      >
        {toHeadingCase(title)}
      </h3>
      <p
        className={cn(
          "mt-2 rounded-md px-1 py-0.5 text-sm leading-6 transition-all duration-300",
          scannerTheme.body,
          "group-hover/deliverable:text-[#374151] dark:group-hover/deliverable:text-[#d4d4d8]",
          "hover:bg-[#eef6c4]/35 hover:text-[#111111] dark:hover:bg-[#2a3218]/55 dark:hover:text-[#fafafa]",
        )}
      >
        {body}
      </p>
    </article>
  );
}
