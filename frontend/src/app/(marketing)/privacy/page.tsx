import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

const updated = "November 18, 2026";

const principles = [
  {
    title: "Public pages only",
    body: "Audits fetch the URL you submit — the same HTML, headers, and assets any visitor can already open in a browser.",
  },
  {
    title: "No site credentials",
    body: "We never ask for logins, API keys, or cookies from your product. Authenticated and private areas stay out of scope.",
  },
  {
    title: "You own the workspace",
    body: "Name, email, and saved reports stay tied to your account so you can review history — and ask us to delete them.",
  },
];

const toc = [
  { id: "overview", label: "Overview" },
  { id: "collect", label: "What we collect" },
  { id: "use", label: "How we use it" },
  { id: "not-collected", label: "What we do not collect" },
  { id: "storage", label: "Storage & retention" },
  { id: "sharing", label: "Sharing" },
  { id: "choices", label: "Your choices" },
  { id: "contact", label: "Contact" },
] as const;

const dataWeKeep = [
  {
    item: "Account name and email",
    why: "Create your workspace, sign you in, and send account-related notices.",
    where: "Stored with your account",
  },
  {
    item: "Submitted URLs and audit reports",
    why: "Show scores, issues, and recommendations, and keep history in the dashboard.",
    where: "Stored in your workspace",
  },
  {
    item: "Session tokens",
    why: "Keep you signed in across page loads until you sign out.",
    where: "Stored in your browser",
  },
  {
    item: "Last submitted URL",
    why: "Prefill the analyzer so you can rescan without retyping the address.",
    where: "Stored in your browser",
  },
];

function CheckIcon() {
  return (
    <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 text-[#6b8f12]" aria-hidden>
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M3 8.5 6.2 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <section className="hero-mesh overflow-hidden pb-14 pt-16 sm:pb-16 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center rounded-full bg-[#e6e9e0] px-3.5 py-1.5 text-xs font-semibold text-[#505b3b]">
              Legal
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm text-[#687064]">Last updated {updated}</p>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#687064]">
              Analyzer is built to inspect public websites, not people. This page explains — in
              plain language — what we store when you run an audit or create an account.
            </p>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-3">
            {principles.map((item) => (
              <article
                key={item.title}
                className="rounded-[1.5rem] border border-[#1b211814] bg-white/90 p-5 text-left shadow-[0_1px_0_rgba(27,33,24,0.03)]"
              >
                <p className="text-base font-semibold tracking-tight text-[#1b2118]">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-16">
            <nav
              aria-label="On this page"
              className="lg:sticky lg:top-24 lg:self-start"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a8476]">
                On this page
              </p>
              <ul className="mt-3 flex flex-wrap gap-2 lg:block lg:space-y-1 lg:gap-0">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="inline-flex rounded-full border border-[#1b211814] bg-[#f7f9f4] px-3 py-1.5 text-sm text-[#1b2118] hover:border-[#505b3b]/50 hover:bg-white lg:block lg:border-0 lg:bg-transparent lg:px-0 lg:py-1.5 lg:text-[#687064] lg:hover:bg-transparent lg:hover:text-[#1b2118]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <article className="max-w-3xl">
              <section id="overview" className="scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">Overview</h2>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  AI Website Analyzer (“Analyzer”) scores publicly reachable pages for SEO,
                  performance, accessibility, UI/UX, code quality, and security. When you paste a
                  URL, our pipeline reads what any visitor can already see: the live document,
                  response headers, and public assets needed to produce a report.
                </p>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  We collect as little personal data as the product needs. Audit snapshots are
                  operational records for scoring and history — not a prospect list, and not
                  something we sell.
                </p>
              </section>

              <section id="collect" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">
                  What we collect
                </h2>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  The details below are the only personal or account-linked data Analyzer stores
                  for the product to work.
                </p>
                <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-[#1b211814]">
                  <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,0.9fr)] bg-[#f3f6ea] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a8476] sm:grid">
                    <span>Data</span>
                    <span>Why we have it</span>
                    <span>Where it lives</span>
                  </div>
                  {dataWeKeep.map((row) => (
                    <div
                      key={row.item}
                      className="grid gap-2 border-t border-[#1b211814] px-5 py-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,0.9fr)] sm:gap-6 first:border-t-0 sm:first:border-t"
                    >
                      <p className="text-sm font-medium text-[#1b2118]">{row.item}</p>
                      <p className="text-sm leading-6 text-[#687064]">{row.why}</p>
                      <p className="text-sm text-[#687064]">{row.where}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-[15px] leading-7 text-[#687064]">
                  Public page content fetched during an audit — markup, metadata, headers, and
                  similar signals — is used to calculate scores and write the report. It is treated
                  as operational diagnostic data, not as a marketing list.
                </p>
              </section>

              <section id="use" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">How we use it</h2>
                <ul className="mt-5 space-y-3">
                  {[
                    "Run the audit you requested and show scores, issues, and next steps.",
                    "Save reports in your dashboard so you can compare later scans.",
                    "Keep you signed in with session tokens stored in your browser.",
                    "Respond if you ask to review, export, or delete your account.",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5 text-[15px] leading-7 text-[#1b2118]">
                      <CheckIcon />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section id="not-collected" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">
                  What we do not collect
                </h2>
                <div className="mt-5 rounded-[1.5rem] bg-[#f3f6ea] px-6 py-6">
                  <ul className="space-y-3 text-[15px] leading-7 text-[#1b2118]">
                    <li className="flex gap-2.5">
                      <CheckIcon />
                      We do not ask for site credentials or crawl behind a login.
                    </li>
                    <li className="flex gap-2.5">
                      <CheckIcon />
                      We do not inspect private intranets, staging hosts that are not publicly
                      reachable, or pages that require a session cookie you did not submit.
                    </li>
                    <li className="flex gap-2.5">
                      <CheckIcon />
                      We do not sell audit reports, rent email addresses, or run third-party
                      advertising cookies on marketing pages.
                    </li>
                    <li className="flex gap-2.5">
                      <CheckIcon />
                      We do not use your audit history to build advertising profiles.
                    </li>
                  </ul>
                </div>
              </section>

              <section id="storage" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">
                  Storage and retention
                </h2>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  Account details and saved reports stay in your workspace until you delete the
                  report or request account removal. Session tokens remain in your browser until
                  you sign out or clear site data.
                </p>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  Guests can start an audit from the homepage. If you continue after signup, the
                  report is attached to the new account so it is not left as an anonymous record.
                  Reports are snapshots of a public page at a point in time — they are not a live
                  feed of your site.
                </p>
              </section>

              <section id="sharing" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">Sharing</h2>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  We do not sell, rent, or trade personal information or audit reports. Data is
                  processed only to operate Analyzer: run the scan you started, store the result
                  you asked to keep, and authenticate your session.
                </p>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  Shareable report links, when you use them, expose the audit you chose to share.
                  Do not circulate a link if the URL or findings should stay inside your team.
                </p>
              </section>

              <section id="choices" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">Your choices</h2>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  You can sign out at any time, which drops the session tokens from the current
                  browser. You can delete individual reports from history in the dashboard. You
                  can request a full account removal by writing from the same email you used to
                  register — we will delete the account record and stored audit history associated
                  with it.
                </p>
              </section>

              <section id="contact" className="mt-12 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">Contact</h2>
                <p className="mt-4 text-[15px] leading-7 text-[#687064]">
                  For privacy questions, data access, or deletion requests, contact us from the
                  email address on your Analyzer account so we can match the request to the right
                  workspace. Related policies live on{" "}
                  <Link href={ROUTES.terms} className="font-medium text-[#1b2118] underline decoration-[#505b3b] underline-offset-4">
                    Terms of use
                  </Link>{" "}
                  and{" "}
                  <Link href={ROUTES.cookies} className="font-medium text-[#1b2118] underline decoration-[#505b3b] underline-offset-4">
                    Cookies
                  </Link>
                  .
                </p>
              </section>
            </article>
          </div>
        </Container>
      </section>

      <section className="bg-[#f7f9f4] py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl rounded-[1.75rem] bg-white px-6 py-10 text-center sm:px-10">
            <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">
              Audit a public page without handing over a login
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#687064]">
              Paste a URL you are allowed to inspect. Analyzer reads the public homepage, scores
              each category, and keeps the report in your workspace — nothing behind a password.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/#analyze">Analyze a website</Button>
              <Button href={ROUTES.signup} variant="secondary">
                Create a free account
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
