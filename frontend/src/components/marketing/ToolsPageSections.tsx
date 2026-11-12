import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { Reveal } from "@/components/motion/Reveal";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const paths = [
  {
    index: "01",
    title: "One page, one pillar",
    body: "Use a tool when you only need UI/UX, performance, or search visibility on a single public URL.",
    href: "#tools-directory",
    label: "Browse tools",
  },
  {
    index: "02",
    title: "A full Shopify store",
    body: "Use the store scanner when you want urgency, trust, product page, and cart scored together across home, PDP, and cart.",
    href: ROUTES.scanner,
    label: "Open scanner",
  },
  {
    index: "03",
    title: "A scored brief you can share",
    body: "Every run returns a score, the issues that matter, and a next step. Save it in your workspace and rescan after the fix.",
    href: ROUTES.sampleReport,
    label: "View a sample",
  },
];

const steps = [
  {
    index: "01",
    title: "Paste a public URL",
    body: "Homepage, landing page, product page, or a staging URL a shopper can already open. No login is sent.",
  },
  {
    index: "02",
    title: "The tool reads that page",
    body: "It checks the signals for that pillar — metadata, vitals, contrast, layout, or the HTML a crawler sees first.",
  },
  {
    index: "03",
    title: "You get a short brief",
    body: "A score, the findings ranked by impact, and a next step you can hand to design or engineering.",
  },
];

const faqs = [
  {
    q: "Are these the same checks as the store scanner?",
    a: "They share the workspace, but the job is different. A tool diagnoses one public URL for one pillar. The scanner scores a Shopify storefront across urgency, trust, product page, and cart.",
  },
  {
    q: "Do I need an account?",
    a: "You can start from the form on this page. Saving the report, history, and rescans live on your account — free to start, no credit card.",
  },
  {
    q: "Can I scan a competitor or a staging URL?",
    a: "Yes, if the page is public. Password-protected staging stays out of scope because the tools only read what a shopper can already open.",
  },
  {
    q: "Which tool should I open first?",
    a: "Search visibility if titles and crawlability are the question. Performance for Core Web Vitals. Accessibility or UI/UX when the page looks fine but shoppers still bounce. Use the pre-launch check right before you ship.",
  },
];

export function ToolsPageSections() {
  return (
    <>
      <section className="mkt-band--muted border-y border-[#e5e7eb] bg-[#f4f5f3] section-y dark:border-[#333338] dark:bg-[#0a0a0a]">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
                Choose a path
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("A single page, or the whole store")}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-[#6b7280]">
                Tools are spot checks. The scanner is the Shopify checklist. Both land in the same
                workspace.
              </p>
            </Reveal>
            <ol className="divide-y divide-[#e5e7eb] dark:divide-[#333338]">
              {paths.map((item) => (
                <li key={item.index} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-6 first:pt-0 last:pb-0">
                  <span className="pt-0.5 text-sm font-bold tabular-nums text-[#c4f542]">{item.index}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(item.title)}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                    <Link
                      href={item.href}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] underline decoration-[#c4f542] decoration-2 underline-offset-4 dark:text-[#fafafa]"
                    >
                      {toHeadingCase(item.label)}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="section-y bg-white dark:bg-[#171717]">
        <Container>
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
              How a tool run works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Three steps, one URL")}
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step) => (
              <li key={step.index} className="list-none border-t border-[#c4f542] pt-5">
                <p className="text-sm font-bold tabular-nums text-[#c4f542]">{step.index}</p>
                <h3 className="mt-3 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                  {toHeadingCase(step.title)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280]">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-y border-[#e5e7eb] bg-[#f4f5f3] section-y dark:border-[#333338] dark:bg-[#0a0a0a]">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
              Common questions
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Before you launch a tool")}
            </h2>
          </Reveal>
          <div className="mx-auto mt-10 max-w-3xl divide-y divide-[#e5e7eb] overflow-hidden rounded-[2px] border border-[#e5e7eb] bg-white dark:divide-[#333338] dark:border-[#333338] dark:bg-[#18181b]">
            {faqs.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                  {item.q}
                  <span className="text-[#6b7280] transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-[#6b7280]">{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <MarketingAuditCta
        title="Start with one URL"
        description="Run a tool on a public page, or open the scanner when the whole Shopify store needs a checklist."
        sectionClassName={cn("bg-white dark:bg-[#171717]")}
      />
    </>
  );
}
