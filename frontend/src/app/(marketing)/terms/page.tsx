import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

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

function GlanceIconGlyph({ name }: { name: GlanceIcon }) {
  const className = "h-[22px] w-[22px]";
  switch (name) {
    case "globe":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
          <path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "chart":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
          <path d="M5 19V9M12 19V5M19 19v-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
          <path
            d="M12 3 6 6v6c0 3.5 2.6 6.8 6 7.5 3.4-.7 6-4 6-7.5V6l-6-3Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "spark":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
          <path
            d="M12 2.5 13.2 8.5h5.8L15 12l1.2 6-4.2-3.5L7.8 18l1.2-6-4-3.5h5.8L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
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
      "Analyzer inspects publicly reachable web pages and produces scores, issue lists, and recommendations across SEO, performance, accessibility, UI/UX, code quality, and security signals. Features may evolve as we add modules, change scoring, or improve the analysis pipeline.",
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
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1b2118] text-xs font-semibold tabular-nums text-[#505b3b]">
      {String(n).padStart(2, "0")}
    </span>
  );
}

export default function TermsPage() {
  return (
    <>
      <section className="hero-mesh overflow-hidden pb-16 pt-16 sm:pb-20 sm:pt-24">
        <Container className="text-center">
          <p className="inline-flex items-center rounded-full border border-[#1b211814] bg-white px-3 py-1 text-xs font-medium text-[#687064]">
            Legal · Terms of use
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-5xl">
            Terms of use
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#687064] sm:text-lg">
            The rules for using Analyzer, running audits, and keeping the platform fair for everyone.
            Read this before you scan a site or create an account.
          </p>
          <p className="mt-3 text-sm text-[#7a8476]">Effective {updated}</p>
        </Container>
      </section>

      <section className="border-y border-[#1b211814] bg-[#f7f9f4] py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#687064]">
              At a glance
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#1b2118]">
              Four rules in plain English
            </h2>
            <p className="mt-3 text-[#687064]">
              The essentials before you read the full terms below.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {atAGlance.map((item) => (
              <article
                key={item.title}
                className="flex h-full flex-col rounded-3xl border border-[#1b211814] bg-white p-6 shadow-sm shadow-[#1b2118]/5"
              >
                <div
                  className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#505b3b] text-[#f7f9f4] shadow-sm shadow-[#1b2118]/5"
                  aria-hidden
                >
                  <GlanceIconGlyph name={item.icon} />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">
                  {item.kicker}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[#1b2118]">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#687064]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">Quick summary</h2>
            <p className="mt-3 text-[#687064]">
              By using Analyzer you agree to the full terms below. These are the headlines.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-3xl rounded-[1.75rem] border border-[#1b21180d] bg-[#f3f6ea] px-6 py-8 sm:px-10 sm:py-9">
            <p className="text-sm leading-7 text-[#1b2118] sm:text-[15px]">
              Analyzer helps you improve <span className="font-medium">public websites</span>. Use it
              responsibly, do not treat scores as legal or compliance proof, and scan only URLs you
              are allowed to test. See{" "}
              <Link
                href={ROUTES.privacy}
                className="font-medium underline decoration-[#505b3b] underline-offset-4"
              >
                Privacy
              </Link>{" "}
              for how we handle your data and audit history on our servers.
            </p>
          </div>
        </Container>
      </section>

      <section className="pb-14 sm:pb-20">
        <Container>
          <div className="mx-auto max-w-3xl">
            <ol className="space-y-8">
              {sections.map((section, index) => (
                <li
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28 rounded-[1.25rem] border border-[#1b211814] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <SectionNumber n={index + 1} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-semibold tracking-tight text-[#1b2118]">
                        {section.title}
                      </h2>
                      <div className="mt-4 space-y-4">
                        {section.body.map((paragraph) => (
                          <p key={paragraph.slice(0, 40)} className="text-[15px] leading-7 text-[#687064]">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-[#1b211814] pt-10 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-3 text-sm">
                <Link
                  href={ROUTES.privacy}
                  className="rounded-full border border-[#1b211814] px-4 py-2 font-medium text-[#1b2118] hover:bg-[#f7f9f4]"
                >
                  Privacy policy
                </Link>
                <Link
                  href={ROUTES.cookies}
                  className="rounded-full border border-[#1b211814] px-4 py-2 font-medium text-[#1b2118] hover:bg-[#f7f9f4]"
                >
                  Cookie policy
                </Link>
              </div>
              <Button href={ROUTES.signup} size="sm">
                Create an account
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}