import { BarChart3, Globe, Shield, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Container } from "@/components/layout/Container";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCard,
} from "@/components/marketing/marketingCardStyles";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

const updated = "November 18, 2026";

const atAGlance = [
  {
    kicker: "Eligible URLs",
    title: "Authorized scans only",
    body: "Run audits on public pages you own or have permission to test — never private or logged-in areas.",
    icon: "globe",
  },
  {
    kicker: "Your reports",
    title: "Guidance, not guarantees",
    body: "Scores and AI tips are diagnostic. They are not legal advice, certification, or a ranking promise.",
    icon: "chart",
  },
  {
    kicker: "Fair use",
    title: "Respect the platform",
    body: "No scraping Analyzer itself, no pipeline abuse, and no automated load that hurts other users.",
    icon: "shield",
  },
  {
    kicker: "Access",
    title: "Free to start",
    body: "Analyzer is free during V1. If paid plans launch, pricing is published before anything applies to you.",
    icon: "spark",
  },
] as const;

type GlanceIcon = (typeof atAGlance)[number]["icon"];

const glanceIconMap: Record<GlanceIcon, LucideIcon> = {
  globe: Globe,
  chart: BarChart3,
  shield: Shield,
  spark: Sparkles,
};

function GlanceIconGlyph({ name }: { name: GlanceIcon }) {
  const Icon = glanceIconMap[name];
  return <Icon className="h-6 w-6 shrink-0" {...lucideDefaults} />;
}

const sections = [
  {
    id: "agreement",
    title: "Agreement",
    body: [
      "These Terms of Use (“Terms”) govern your access to AI Website Analyzer (“Analyzer”, “we”, “us”) and our website, dashboard, and audit tools. By creating an account, running a scan, or continuing to use the service after we post an update, you agree to these Terms.",
      "If you use Analyzer on behalf of a company, you represent that you have authority to bind that organization. If you do not agree, do not use the service.",
    ],
  },
  {
    id: "service",
    title: "The service",
    body: [
      "Analyzer inspects publicly reachable web pages and produces scores, issue lists, and recommendations across search visibility, performance, accessibility, UI/UX, code quality, and security signals. Features may evolve as we add modules, change scoring, or improve the analysis pipeline.",
      "We strive for accurate diagnostics but audits reflect a point-in-time snapshot of what our systems can fetch without your site credentials. Results are not legal, security, or accessibility certification.",
    ],
  },
  {
    id: "eligibility",
    title: "Eligible use",
    body: [
      "You may submit only URLs you are permitted to analyze — for example your own site, a client project with permission, or a clearly public demo. Do not use Analyzer to probe networks, systems, or pages you do not have rights to test.",
      "Do not submit intranet hosts, staging environments that are not publicly reachable, or any URL that requires a password, cookie, or API key you have not been authorized to use in this product.",
    ],
  },
  {
    id: "account",
    title: "Accounts",
    body: [
      "You are responsible for your account credentials and for activity under your account. Provide accurate registration information and notify us if you suspect unauthorized access.",
      "You may sign out at any time. We may suspend or close accounts that violate these Terms or pose risk to the platform or other users.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: [
      "You must not attempt to reverse engineer, scrape, or overload Analyzer; bypass rate limits; interfere with other users; or use the service for unlawful, harassing, or misleading purposes.",
      "You must not use audit output to misrepresent compliance, impersonate another brand, or automate bulk requests in a way that degrades the service for others.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: [
      "Analyzer’s software, branding, and documentation remain our property or our licensors’ property. Your audit reports are generated for your use in improving sites you are allowed to work on.",
      "You grant us the limited rights needed to process URLs you submit, store reports in your workspace, and operate the product. You retain ownership of your website content; we do not claim ownership of your site.",
    ],
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: [
      "The service is provided on an “as is” and “as available” basis. We disclaim warranties of merchantability, fitness for a particular purpose, and non-infringement to the fullest extent permitted by law.",
      "Audit scores, issue severities, and AI-generated recommendations are informational. They are not a substitute for professional security review, legal counsel, or formal accessibility auditing.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: [
      "To the fullest extent permitted by law, we are not liable for indirect, incidental, special, consequential, or punitive damages, or for loss of profits, data, goodwill, or business interruption arising from your use of Analyzer.",
      "Our total liability for claims related to the service is limited to the greater of (a) amounts you paid us for the service in the twelve months before the claim, or (b) fifty US dollars if you have not paid for the service.",
    ],
  },
  {
    id: "changes",
    title: "Changes",
    body: [
      "We may update these Terms or change features. When we do, we will revise the “Last updated” date at the top of this page. Material changes may also be highlighted in the product or via email when appropriate.",
      "Continued use after changes take effect means you accept the revised Terms. If you disagree, stop using the service and request account deletion.",
    ],
  },
  {
    id: "pricing",
    title: "Pricing",
    body: [
      "Analyzer may be free during early releases. If we introduce paid plans, pricing and limits will be described on the Pricing section before charges apply to your account.",
      "We may offer beta or promotional access at our discretion. Free tiers may include usage limits to keep the platform stable for all users.",
    ],
  },
  {
    id: "termination",
    title: "Termination",
    body: [
      "You may stop using Analyzer at any time. We may suspend or terminate access if you breach these Terms, if required by law, or to protect the service.",
      "Provisions that by nature should survive termination — including disclaimers, limitations of liability, and acceptable-use obligations — continue to apply.",
    ],
  },
  {
    id: "related",
    title: "Related policies & contact",
    body: [
      "Our Privacy Policy explains how we handle account and audit data. Our Cookie Policy describes essential tokens used to keep you signed in.",
      "Questions about these Terms: contact us from the email on your Analyzer account so we can verify your workspace. See Privacy for data and deletion requests.",
    ],
  },
] as const;

function SectionNumber({ n }: { n: number }) {
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111111] text-xs font-semibold tabular-nums text-[#c4f542] dark:bg-[#0a0a0a]">
      {String(n).padStart(2, "0")}
    </span>
  );
}

export default function TermsPage() {
  return (
    <>
      <section className="mkt-band--black hero-mesh hero-mesh-animated relative overflow-hidden pb-12 pt-14 sm:pb-20 sm:pt-24">
        <Container size="wide" className="text-center">
          <p className="inline-flex items-center rounded-full border border-[#e5e7eb] bg-white px-3 py-1 text-xs font-medium text-[#6b7280]">
            Legal · Terms of use
          </p>
          <h1 className="home-title mx-auto mt-4 max-w-3xl text-[2rem] leading-tight sm:mt-5 sm:text-5xl">
            {toHeadingCase("Terms of use")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl px-1 text-[15px] leading-7 text-[#6b7280] sm:mt-5 sm:text-lg">
            The rules for using Analyzer, running audits, and keeping the platform fair for everyone.
            Read this before you scan a site or create an account.
          </p>
          <p className="mt-3 text-sm text-[#6b7280]">Effective {updated}</p>
        </Container>
      </section>

      <section className="mkt-band--muted border-y border-[#e5e7eb] bg-[#f4f5f3] section-y">
        <Container size="wide">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#6b7280] sm:text-sm">
              At a glance
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
              {toHeadingCase("Four rules in plain English")}
            </h2>
            <p className="mt-3 text-[15px] text-[#6b7280] sm:text-base">
              The essentials before you read the full terms below.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {atAGlance.map((item) => (
              <article key={item.title} className={interactiveCard}>
                <div className={cardGlowOrb} aria-hidden />
                <div
                  className="icon-chip relative mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#c4f542] text-[#0a0a0a] transition-transform duration-500 group-hover:scale-110"
                  aria-hidden
                >
                  <GlanceIconGlyph name={item.icon} />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
                  {item.kicker}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[#111111]">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                <div className={cardAccentLine} aria-hidden />
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="mkt-band--black section-y">
        <Container size="wide">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
              {toHeadingCase("Quick summary")}
            </h2>
            <p className="mt-3 text-[15px] text-[#6b7280] sm:text-base">
              By using Analyzer you agree to the full terms below. These are the headlines.
            </p>
          </div>
          <div className="mx-auto mt-8 max-w-3xl rounded-[1.35rem] border border-[#1111110d] bg-[#eef6c4] px-4 py-6 sm:mt-10 sm:rounded-[1.75rem] sm:px-10 sm:py-9">
            <p className="text-sm leading-7 text-[#111111] sm:text-[15px]">
              Analyzer helps you improve <span className="font-medium">public websites</span>. Use it
              responsibly, do not treat scores as legal or compliance proof, and scan only URLs you
              are allowed to test. See{" "}
              <Link
                href={ROUTES.privacy}
                className="font-medium underline decoration-[#c4f542] underline-offset-4"
              >
                Privacy
              </Link>{" "}
              for how we handle your data and audit history on our servers.
            </p>
          </div>
        </Container>
      </section>

      <section className="mkt-band--muted bg-[#f4f5f3] pb-14 pt-2 sm:pb-20 sm:pt-4">
        <Container size="wide">
          <div className="mx-auto w-full max-w-3xl">
            <ol className="space-y-4 sm:space-y-6 md:space-y-8">
              {sections.map((section, index) => (
                <li
                  key={section.id}
                  id={section.id}
                  className="home-surface scroll-mt-28 rounded-[1.15rem] border border-[#e5e7eb] bg-white px-4 py-5 sm:rounded-[1.25rem] sm:px-6 sm:py-7 md:p-8"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <SectionNumber n={index + 1} />
                    <h2 className="min-w-0 text-lg font-semibold tracking-tight text-[#111111] sm:text-xl">
                      {toHeadingCase(section.title)}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-4">
                    {section.body.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 40)}
                        className="text-[14px] leading-[1.7] text-[#6b7280] sm:text-[15px] sm:leading-7"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-10 flex flex-col items-stretch gap-4 border-t border-[#e5e7eb] pt-8 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:pt-10">
              <div className="flex flex-wrap gap-2.5 text-sm sm:gap-3">
                <Link
                  href={ROUTES.privacy}
                  className="rounded-full border border-[#e5e7eb] px-4 py-2 font-medium text-[#111111] hover:bg-[#f4f5f3] dark:border-[#2a2a2a] dark:text-[#fafafa] dark:hover:bg-[#171717]"
                >
                  Privacy policy
                </Link>
                <Link
                  href={ROUTES.cookies}
                  className="rounded-full border border-[#e5e7eb] px-4 py-2 font-medium text-[#111111] hover:bg-[#f4f5f3] dark:border-[#2a2a2a] dark:text-[#fafafa] dark:hover:bg-[#171717]"
                >
                  Cookie policy
                </Link>
              </div>
              <Button href={ROUTES.signup} size="sm" className="w-full justify-center sm:w-auto">
                Create an account
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
