import { ChevronDown } from "lucide-react";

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
];

export function FaqList() {
  return (
    <div className="home-surface divide-y divide-[#e5e7eb] overflow-hidden rounded-3xl border border-[#e5e7eb] bg-white dark:divide-[#3f3f46] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
      {FAQS.map((item) => (
        <details key={item.q} className="faq-details group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
            {item.q}
            <ChevronDown
              className="faq-chevron h-4 w-4 shrink-0 text-[#6b7280] dark:text-[#a1a1aa]"
              strokeWidth={2}
              aria-hidden
            />
          </summary>
          <p className="faq-answer mt-3 max-w-3xl text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}