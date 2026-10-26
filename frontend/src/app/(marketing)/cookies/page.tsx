import Link from "next/link";

import { IconCheck, IconStorage } from "@/components/icons/UiIcons";
import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import {
  cardAccentLine,
  interactiveCard,
  interactiveCardSlide,
  interactiveCardStat,
  interactiveCardTilt,
} from "@/components/marketing/marketingCardStyles";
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
    <span className="mt-[3px] inline-flex text-[#111111]" aria-hidden>
      <IconCheck />
    </span>
  );
}

function StorageIcon() {
  return <IconStorage />;
}

export default function CookiesPage() {
  return (
    <>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-16 sm:pb-20 sm:pt-24">
        <Container className="text-center">
          <p className="inline-flex items-center rounded-full border border-[#e5e7eb] bg-white px-3 py-1 text-xs font-medium text-[#6b7280]">
            Cookies &amp; browser storage
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
            Cookie policy
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6b7280] sm:text-lg">
            Analyzer stores only what keeps you signed in and the product working. No ad cookies, no
            hidden trackers on our pages.
          </p>
          <p className="mt-3 text-sm text-[#6b7280]">Last updated {updated}</p>
        </Container>
      </section>

      <section className="border-y border-[#e5e7eb] bg-[#f4f5f3] py-14">
        <Container>
          <p className="text-center text-sm font-medium uppercase tracking-[0.18em] text-[#111111]">
            At a glance
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
              <article
                key={item.label}
                className={interactiveCardStat}
              >
                <p className="text-3xl font-semibold text-[#111111] transition-transform duration-500 group-hover:scale-110">
                  {item.value}
                </p>
                <p className="mt-2 font-medium text-[#111111]">{item.label}</p>
                <p className="mt-1 text-sm text-[#6b7280]">{item.hint}</p>
                <div className={`${cardAccentLine} mx-auto mt-3 max-w-[3rem] group-hover:w-full`} aria-hidden />
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              What we store in your browser
            </h2>
            <p className="mt-3 text-[#6b7280]">
              Two local storage keys after you sign in. They are required for auth — not for ads or
              profiling.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {stored.map((item) => (
              <article
                key={item.code}
                className={interactiveCardSlide}
              >
                <div
                  className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c4f542] text-[#111111] shadow-sm shadow-[#111111]/5"
                  aria-hidden
                >
                  <StorageIcon />
                </div>
                <h3 className="text-lg font-semibold text-[#111111]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                <code className="mt-4 block text-xs text-[#6b7280]">{item.code}</code>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-[#6b7280]">
            A URL you enter in the scanner may be remembered in this browser only until you clear site
            data. We use{" "}
            <span className="font-medium text-[#111111]">local storage</span>, not third-party
            cookies — clear <strong className="font-medium text-[#111111]">site data</strong> for the
            full reset.
          </p>
        </Container>
      </section>

      <section className="bg-[#f4f5f3] py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              What we do not use
            </h2>
            <p className="mt-3 text-[#6b7280]">
              Marketing and app surfaces stay free of tracking you did not ask for.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {notUsed.map((item) => (
              <article key={item.title} className={interactiveCardTilt}>
                <h3 className="text-lg font-semibold text-[#111111]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              How to clear storage
            </h2>
            <p className="mt-3 text-[#6b7280]">
              You can remove Analyzer data from your browser without contacting support.
            </p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-4">
            {clearSteps.map((step, index) => (
              <article key={step.title} className={interactiveCard}>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#c4f542] text-sm font-semibold text-[#111111]">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#111111]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280]">{step.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl rounded-[1.75rem] border border-[#1111110d] bg-[#eef6c4] px-6 py-8 sm:px-10 sm:py-11">
            <h3 className="text-[1.35rem] font-semibold tracking-tight text-[#111111]">
              Related policies
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#6b7280]">
              Account data and audits on our servers are described in Privacy. Rules for using the
              product are in Terms.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                "Privacy — what we store on our servers and your deletion choices.",
                "Terms — acceptable use, scans, and service limits.",
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-6 text-[#111111]">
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

      <MarketingAuditCta
        title="Ready to run an audit?"
        description="Paste a public URL, get scored categories, and save reports in your workspace."
      />
    </>
  );
}
