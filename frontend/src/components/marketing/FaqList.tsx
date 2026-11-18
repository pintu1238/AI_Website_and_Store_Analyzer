import { ChevronDown } from "lucide-react";

import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "What does the website audit check?",
    a: "Analyzer inspects publicly available pages across search visibility, performance, accessibility, UI/UX, code quality, and security signals — then ranks issues by impact so you know what to fix first.",
  },
  {
    q: "Is the analyzer free to use?",
    a: "Yes. Current access includes the full audit workflow for registered accounts — scores, issues, and recommendations — without a paid plan.",
  },
  {
    q: "How long does an audit take?",
    a: "Most public homepages finish in a few seconds. The pipeline fetches the page, scores each category, and stores the report in your dashboard.",
  },
  {
    q: "How is this different from Lighthouse?",
    a: "Lighthouse is a lab snapshot in DevTools. Analyzer combines search visibility, performance, accessibility, and UI/UX in one scan, then turns findings into a prioritized action list.",
  },
  {
    q: "Do I need technical knowledge?",
    a: "No. Paste a URL and review the report in plain language. Developers still get category scores and issue detail they can act on.",
  },
  {
    q: "Can I audit competitor websites?",
    a: "Yes. Any publicly reachable URL can be analyzed, which is useful for benchmarking search visibility, speed, and accessibility against sites in your space.",
  },
  {
    q: "What are Core Web Vitals?",
    a: "They are Google’s loading, interactivity, and visual-stability metrics. Weak scores can hurt both user experience and search visibility.",
  },
  {
    q: "Is website data kept private?",
    a: "Analyzer only reads public content — the same information any visitor can see. Credentials and private pages are never requested.",
  },
] as const;

export function FaqList() {
  return (
    <div
      className={cn(
        "home-surface group/faq divide-y divide-[#e5e7eb] overflow-hidden rounded-3xl border border-[#e5e7eb] bg-white",
        "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-1 hover:border-[#d4d8cc] hover:shadow-[0_24px_56px_rgba(17,17,17,0.08)]",
        "dark:divide-[#333338] dark:border-[#333338] dark:bg-[#1c1c1c] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
        "dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_24px_56px_rgba(0,0,0,0.5)]",
      )}
    >
      {FAQS.map((item) => (
        <details key={item.q} className="faq-details px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
            <span className="min-w-0 pr-2">{formatAuditNarrative(item.q)}</span>
            <ChevronDown className="faq-chevron h-4 w-4 shrink-0 text-[#6b7280] dark:text-[#a1a1aa]" strokeWidth={2} aria-hidden />
          </summary>
          <p className="faq-answer mt-3 max-w-3xl text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
            {formatAuditNarrative(item.a)}
          </p>
        </details>
      ))}
    </div>
  );
}