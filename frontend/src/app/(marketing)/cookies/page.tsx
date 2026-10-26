import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

const updated = "November 18, 2026";

const stats = [
  { value: "2", label: "Essential keys", hint: "Session tokens in local storage" },
  { value: "0", label: "Ad cookies", hint: "No third-party marketing trackers" },
  { value: "You", label: "In control", hint: "Sign out or clear site data anytime" },
  { value: "V1", label: "Plain policy", hint: "Updated here if analytics is added" },
] as const;

const stored = [
  {
    title: "Active session",
    body: "Keeps you signed in while you use the dashboard and scanner.",
    code: ACCESS_TOKEN_KEY,
  },
  {
    title: "Session refresh",
    body: "Renews your login without entering your password on every visit.",
    code: REFRESH_TOKEN_KEY,
  },
] as const;

const notUsed = [
  {
    title: "Advertising cookies",
    body: "We do not load third-party ad networks on marketing or app pages.",
  },
  {
    title: "Social tracking pixels",
    body: "No Facebook, LinkedIn, or similar embed trackers.",
  },
  {
    title: "Cross-site marketing",
    body: "Your audit history is not shared with data brokers.",
  },
  {
    title: "Analytics beacons",
    body: "Not used today. This page updates before anything goes live.",
  },
] as const;

const clearSteps = [
  {
    title: "Open browser settings",
    body: "Go to Privacy, Security, or Site data — wording varies by browser.",
  },
  {
    title: "Select this site",
    body: "Choose localhost or your deployed Analyzer domain.",
  },
  {
    title: "Clear site data",
    body: "Remove cookies and local storage for that origin only.",
  },
  {
    title: "Sign in again",
    body: "Reload Analyzer and log back in with your account.",
  },
] as const;

function CheckIcon() {
  return (
    <span className="mt-[3px] inline-flex h-4 w-4 shrink-0 items-center justify-center text-[#6b8f12]" aria-hidden>
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M3 8.5 6.2 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function StorageIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" aria-hidden>
      <rect x="4" y="5" width="16" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export default function CookiesPage() {
  return (
    <>
      <section className="hero-mesh overflow-hidden pb-16 pt-16 sm:pb-20 sm:pt-24">
        <Container className="text-center">
          <p className="inline-flex items-center rounded-full border border-[#1b211814] bg-white px-3 py-1 text-xs font-medium text-[#687064]">
            Cookies &amp; browser storage
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-5xl">
            Cookie policy
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#687064] sm:text-lg">
            Analyzer stores only what keeps you signed in and the product working. No ad cookies, no
            hidden trackers on our pages.
          </p>
          <p className="mt-3 text-sm text-[#7a8476]">Last updated {updated}</p>
        </Container>
      </section>

      <section className="border-y border-[#1b211814] bg-[#f7f9f4] py-14">
        <Container>
          <p className="text-center text-sm font-medium uppercase tracking-[0.18em] text-[#1b2118]">
            At a glance
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
              <article
                key={item.label}
                className="rounded-3xl border border-[#1b211814] bg-white p-6 text-center shadow-sm shadow-[#1b2118]/5"
              >
                <p className="text-3xl font-semibold text-[#1b2118]">{item.value}</p>
                <p className="mt-2 font-medium text-[#1b2118]">{item.label}</p>
                <p className="mt-1 text-sm text-[#687064]">{item.hint}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              What we store in your browser
            </h2>
            <p className="mt-3 text-[#687064]">
              Two local storage keys after you sign in. They are required for auth — not for ads or
              profiling.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {stored.map((item) => (
              <article
                key={item.code}
                className="rounded-3xl border border-[#1b211814] bg-white p-6"
              >
                <div
                  className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#505b3b] text-[#f7f9f4] shadow-sm shadow-[#1b2118]/5"
                  aria-hidden
                >
                  <StorageIcon />
                </div>
                <h3 className="text-lg font-semibold text-[#1b2118]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
                <code className="mt-4 block text-xs text-[#7a8476]">{item.code}</code>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-[#687064]">
            A URL you enter in the scanner may be remembered in this browser only until you clear site
            data. We use{" "}
            <span className="font-medium text-[#1b2118]">local storage</span>, not third-party
            cookies — clear <strong className="font-medium text-[#1b2118]">site data</strong> for the
            full reset.
          </p>
        </Container>
      </section>

      <section className="bg-[#f7f9f4] py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              What we do not use
            </h2>
            <p className="mt-3 text-[#687064]">
              Marketing and app surfaces stay free of tracking you did not ask for.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {notUsed.map((item) => (
              <article key={item.title} className="rounded-3xl bg-white p-6">
                <h3 className="text-lg font-semibold text-[#1b2118]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              How to clear storage
            </h2>
            <p className="mt-3 text-[#687064]">
              You can remove Analyzer data from your browser without contacting support.
            </p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-4">
            {clearSteps.map((step, index) => (
              <article key={step.title} className="rounded-3xl border border-[#1b211814] bg-white p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#505b3b] text-sm font-semibold text-[#f7f9f4]">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#1b2118]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{step.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl rounded-[1.75rem] border border-[#1b21180d] bg-[#f3f6ea] px-6 py-8 sm:px-10 sm:py-11">
            <h3 className="text-[1.35rem] font-semibold tracking-tight text-[#1b2118]">
              Related policies
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#687064]">
              Account data and audits on our servers are described in Privacy. Rules for using the
              product are in Terms.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                "Privacy — what we store on our servers and your deletion choices.",
                "Terms — acceptable use, scans, and service limits.",
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-6 text-[#1b2118]">
                  <CheckIcon />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href={ROUTES.privacy} variant="secondary" size="lg" className="bg-white sm:min-w-[12rem]">
                Privacy policy
              </Button>
              <Button href={ROUTES.terms} variant="secondary" size="lg" className="bg-white sm:min-w-[12rem]">
                Terms of use
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div className="rounded-[2rem] bg-[#1b2118] px-8 py-12 text-center text-white sm:px-12">
            <h2 className="text-3xl font-semibold tracking-tight">Ready to run an audit?</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-white/70 sm:text-base">
              Paste a public URL, get scored categories, and save reports in your workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href="/#analyze" size="lg">
                Analyze website →
              </Button>
              <Button href={ROUTES.login} variant="secondary" size="lg" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
                Sign in
              </Button>
            </div>
            <p className="mt-6 text-sm text-white/60">
              More detail in our{" "}
              <Link href={ROUTES.privacy} className="underline decoration-[#505b3b] underline-offset-4">
                Privacy policy
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}