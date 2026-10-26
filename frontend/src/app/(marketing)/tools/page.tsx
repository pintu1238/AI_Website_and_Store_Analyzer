import Link from "next/link";

import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { Container } from "@/components/layout/Container";
import { TOOL_LINKS } from "@/constants/routes";

const tools = [
  {
    href: "/tools/seo-checker",
    title: "Free on-page SEO checker",
    body: "Audit metadata, canonicals, robots directives, and structured data with prioritized recommendations.",
    tags: ["Title & meta", "Canonical tags", "Schema.org JSON-LD"],
  },
  {
    href: "/tools/performance-checker",
    title: "Website speed & Core Web Vitals checker",
    body: "Benchmark page speed against loading, stability, and interactivity thresholds.",
    tags: ["LCP", "CLS", "INP"],
  },
  {
    href: "/tools/accessibility-checker",
    title: "Web accessibility (WCAG 2.1) checker",
    body: "Detect contrast failures, missing alt text, and ARIA defects before users hit them.",
    tags: ["WCAG 2.1 AA", "axe-core", "Screen reader readiness"],
  },
  {
    href: "/tools/ui-ux-review",
    title: "AI-powered UI/UX website review",
    body: "Review visual hierarchy, typography, mobile viewport, and tap targets.",
    tags: ["Visual hierarchy", "Mobile ergonomics", "Typography"],
  },
  {
    href: "/tools/pre-deployment-seo-check",
    title: "Pre-deployment SEO check tool",
    body: "Catch robots leaks, sitemap defects, and metadata regressions before launch.",
    tags: ["Release gate", "Staging QA"],
  },
  {
    href: "/tools/javascript-seo-audit",
    title: "JavaScript SEO audit tool",
    body: "Check modern JS apps for crawlability, hydration gaps, and indexable content.",
    tags: ["React / Next.js", "SSR crawlability"],
  },
];

export default function ToolsPage() {
  return (
    <div className="hero-mesh py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-[#1b2118]">
            Website intelligence tools
          </h1>
          <p className="mt-4 text-[#687064]">
            Purpose-built tools to analyze, benchmark, and optimize web apps across SEO,
            performance, accessibility, and UI/UX.
          </p>
        </div>

        <section className="mx-auto mt-12 max-w-3xl rounded-[2rem] border border-[#1b211814] bg-white p-6 sm:p-8">
          <h2 className="text-center text-xl font-semibold text-[#1b2118]">
            Run a unified 5-pillar website audit
          </h2>
          <p className="mt-2 text-center text-sm text-[#687064]">
            Enter any public URL to analyze all categories in one scan.
          </p>
          <HeroScanForm />
        </section>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {tools.map((tool) => (
            <article key={tool.href} className="rounded-3xl border border-[#1b211814] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#1b2118]">{tool.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#687064]">{tool.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tool.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-[#505b3b] px-2.5 py-1 text-[11px] font-medium text-[#f7f9f4]">
                    {tag}
                  </span>
                ))}
              </div>
              <Link
                href={tool.href}
                className="mt-5 inline-flex text-sm font-semibold text-[#1b2118] hover:underline"
              >
                Launch tool →
              </Link>
            </article>
          ))}
        </div>
        <p className="sr-only">{TOOL_LINKS.length} tools in directory</p>
      </Container>
    </div>
  );
}
