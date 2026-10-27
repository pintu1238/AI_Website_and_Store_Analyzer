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
import {
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { ROUTES, TOOL_LINKS } from "@/constants/routes";
import { cn } from "@/lib/utils";

const reportDeliverables = [
  {
    title: "Overall checklist score",
    body: "Single 0–100 score from all 21 weighted pass/fail detectors on the crawl.",
    Icon: BarChart3,
  },
  {
    title: "Four category scores",
    body: "Urgency, trust, product page, and cart — each with its own breakdown and weight.",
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
      "Yes. The store scanner runs the full 21-point Shopify conversion checklist across multiple templates. Tools like Search Visibility or Performance check one public URL at a time for that module only.",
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

const GROUP_ORDER: ChecklistGroup[] = ["urgency", "trust", "pdp", "cart"];

export function ScannerPageLowerSections() {
  return (
    <div className="mt-10 space-y-10 pb-4">
      <section
        className="dash-in overflow-hidden border border-[#e5e7eb] bg-white px-5 py-8 sm:px-8 sm:py-10"
        aria-labelledby="scanner-report-heading"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
          Deliverables
        </p>
        <h2
          id="scanner-report-heading"
          className="mt-1 text-2xl font-semibold tracking-tight text-[#111111] sm:text-[1.65rem]"
        >
          What you get in every store report
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6b7280]">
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
        className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-[#f4f5f3] px-5 py-8 sm:px-8 sm:py-10"
        aria-labelledby="scanner-full-checklist-heading"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              Full matrix
            </p>
            <h2
              id="scanner-full-checklist-heading"
              className="mt-1 text-2xl font-semibold tracking-tight text-[#111111]"
            >
              All {CHECKLIST_TOTAL_POINTS} checklist detectors
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#6b7280]">
              Equal marks per item — your score is the share of checks present on the crawled
              templates. Expand any group in the sidebar while you scan; the full list lives here too.
            </p>
          </div>
          <ShoppingBag className="hidden h-10 w-10 text-[#111111]/15 sm:block" {...lucideDefaults} />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {GROUP_ORDER.map((groupKey) => {
            const meta = AUDIT_CATEGORY_PREVIEWS.find((g) => g.key === groupKey);
            const points = CHECKLIST_POINTS.filter((p) => p.group === groupKey);
            return (
              <div
                key={groupKey}
                className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_0_rgba(17,17,17,0.03)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#e5e7eb] pb-3">
                  <h3 className="text-base font-semibold text-[#111111]">
                    {meta?.label ?? groupKey}
                  </h3>
                  <span className="text-xs font-semibold text-[#6b7280]">
                    {points.length} checks · {meta?.weight}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#6b7280]">{meta?.description}</p>
                <ol className="mt-4 space-y-3">
                  {points.map((point, index) => (
                    <li key={point.code} className="flex gap-3 text-sm">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111111] text-[11px] font-semibold text-[#c4f542]">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium text-[#111111]">{point.label}</p>
                        <p className="mt-0.5 text-[13px] leading-snug text-[#6b7280]">
                          {point.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </section>

      <section
        className="dash-in overflow-hidden border border-[#e5e7eb] bg-white px-5 py-8 sm:px-8 sm:py-10"
        aria-labelledby="scanner-vs-tools-heading"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
          Compare
        </p>
        <h2 id="scanner-vs-tools-heading" className="mt-1 text-2xl font-semibold text-[#111111]">
          Store scanner vs single-page tools
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7280]">
          Use the scanner for holistic Shopify conversion readiness. Use marketing tools when you only
          need one URL diagnosed for search, speed, accessibility, or UX.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e5e7eb] bg-[#f4f5f3]">
                <th className="px-4 py-3 font-semibold text-[#111111]">Capability</th>
                <th className="px-4 py-3 font-semibold text-[#111111]">Store scanner</th>
                <th className="px-4 py-3 font-semibold text-[#111111]">Marketing tools</th>
              </tr>
            </thead>
            <tbody className="text-[#6b7280]">
              {[
                ["Scope", "Multi-page storefront crawl", "One URL per run"],
                ["Focus", "21 conversion checklist items", "Module-specific (SEO, CWV, etc.)"],
                ["Best for", "Shopify merchandising & theme QA", "Quick landing / PDP spot checks"],
                ["Output", "Weighted score + category reports", "Module score + issues"],
                ["Workspace", "History & saved stores", "Same account, separate runs"],
              ].map(([cap, scanner, tools]) => (
                <tr key={cap} className="border-b border-[#e5e7eb] last:border-0">
                  <td className="px-4 py-3 font-medium text-[#111111]">{cap}</td>
                  <td className="px-4 py-3">{scanner}</td>
                  <td className="px-4 py-3">{tools}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {TOOL_LINKS.filter((t) => t.href !== ROUTES.tools)
            .slice(0, 4)
            .map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="rounded-full border border-[#e5e7eb] bg-[#f4f5f3] px-3 py-1.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]/20 hover:bg-white"
              >
                {tool.label}
              </Link>
            ))}
          <Link
            href={ROUTES.tools}
            className="rounded-full border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-semibold text-[#f4f5f3] transition-opacity hover:opacity-90"
          >
            All tools
          </Link>
        </div>
      </section>

      <section
        className="overflow-hidden rounded-2xl border border-[#111111] bg-[#111111] px-5 py-8 text-[#f4f5f3] sm:px-8 sm:py-10"
        aria-labelledby="scanner-rescan-heading"
      >
        <div className="flex items-start gap-3">
          <CalendarClock className="h-6 w-6 shrink-0 text-[#c4f542]" {...lucideDefaults} />
          <div>
            <h2 id="scanner-rescan-heading" className="text-xl font-semibold sm:text-2xl">
              When to run another scan
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#c8d4b8]">
              Stores change constantly. Book these moments so scores reflect what shoppers actually see.
            </p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rescanMoments.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-4 transition-colors hover:border-[#c4f542]/40 hover:bg-white/10"
            >
              <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#c8d4b8]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="scanner-faq-heading">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
            Support
          </p>
          <h2 id="scanner-faq-heading" className="mt-1 text-2xl font-semibold text-[#111111]">
            Scanner FAQ
          </h2>
          <p className="mt-2 text-sm text-[#6b7280]">
            Common questions about URLs, timing, and how this differs from the tools directory.
          </p>
        </div>
        <FaqAccordion items={scannerFaqs} id="scanner-faq" />
      </section>

      <section className="rounded-2xl border border-[#e5e7eb] bg-[#eef6c4]/60 px-6 py-8 sm:px-10 sm:py-9">
        <h2 className="text-lg font-semibold text-[#111111]">Keep momentum after the first scan</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#6b7280]">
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
        "group rounded-2xl border border-[#e5e7eb] bg-[#f4f5f3]/40 p-5",
        "transition-[transform,box-shadow,border-color] duration-300",
        "hover:-translate-y-0.5 hover:border-[#c4f542]/50 hover:bg-white hover:shadow-[0_12px_28px_rgba(17,17,17,0.06)]",
      )}
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#111111] transition-transform duration-300 group-hover:scale-105">
        <Icon className="h-5 w-5" {...lucideDefaults} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-[#111111]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#6b7280]">{body}</p>
    </article>
  );
}
