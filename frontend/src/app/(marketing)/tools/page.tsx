import Link from "next/link";

import {
  AuditModuleIcon,
  type AuditModuleIconKey,
} from "@/components/icons/AuditModuleIcons";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { Container } from "@/components/layout/Container";
import { TOOL_LINKS } from "@/constants/routes";

const tools: Array<{
  href: string;
  title: string;
  body: string;
  tags: string[];
  icon: AuditModuleIconKey;
}> = [
  {
    href: "/tools/seo-checker",
    title: "Free on-page search visibility checker",
    body: "Audit metadata, canonicals, robots directives, and heading structure with prioritized recommendations.",
    tags: ["Title & meta", "Canonical tags", "Crawlability"],
    icon: "seo",
  },
  {
    href: "/tools/performance-checker",
    title: "Website speed & Core Web Vitals checker",
    body: "Benchmark loading, visual stability, and interactivity on a live URL.",
    tags: ["LCP", "CLS", "INP"],
    icon: "performance",
  },
  {
    href: "/tools/accessibility-checker",
    title: "Web accessibility checker",
    body: "Detect contrast, alt text, labels, and landmark issues before users do.",
    tags: ["WCAG 2.1 AA", "Contrast", "Keyboard access"],
    icon: "accessibility",
  },
  {
    href: "/tools/ui-ux-review",
    title: "AI-powered UI/UX website review",
    body: "Review visual hierarchy, typography, mobile viewport, and tap targets.",
    tags: ["Visual hierarchy", "Mobile ergonomics", "Typography"],
    icon: "ui-ux",
  },
  {
    href: "/tools/pre-deployment-seo-check",
    title: "Pre-deployment search check tool",
    body: "Catch robots leaks, sitemap gaps, and metadata regressions before launch.",
    tags: ["Release gate", "Staging QA", "Index safety"],
    icon: "seo",
  },
  {
    href: "/tools/javascript-seo-audit",
    title: "JavaScript crawl audit tool",
    body: "Check SPAs and hybrid apps for crawlable HTML, links, and indexable metadata.",
    tags: ["React / Next.js", "SSR crawlability"],
    icon: "code",
  },
];

export default function ToolsPage() {
  return (
    <>
    <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-14 sm:pb-20 sm:pt-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>
      <Container className="relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-[#1b2118]">
            Website intelligence tools
          </h1>
          <p className="mt-4 text-[#687064]">
            Purpose-built landing tools for search visibility, speed, accessibility, UX, and release QA — plus a
            Shopify conversion checklist in the app dashboard.
          </p>
        </div>

        <section className="mx-auto mt-12 max-w-3xl rounded-[2rem] border border-[#1b211814] bg-white/90 p-6 shadow-[0_18px_50px_rgba(27,33,24,0.06)] sm:p-8">
          <h2 className="text-center text-xl font-semibold text-[#1b2118]">
            Run a unified website audit
          </h2>
          <p className="mt-2 text-center text-sm text-[#687064]">
            Enter any public URL — marketing tools and the in-app scanner share the same workspace.
          </p>
          <HeroScanForm />
        </section>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {tools.map((tool) => (
            <article
              key={tool.href}
              className="marketing-card rounded-3xl border border-[#1b211814] bg-white p-6 transition hover:shadow-[0_12px_32px_rgba(27,33,24,0.06)]"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f3c8] text-[#3d4f14] ring-1 ring-[#c8f542]/40">
                <AuditModuleIcon name={tool.icon} className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-[#1b2118]">{tool.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#687064]">{tool.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tool.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#505b3b] px-2.5 py-1 text-[11px] font-medium text-[#f7f9f4]"
                  >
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
    </section>
    </>
  );
}