"use client";

import Link from "next/link";
import {
  Ban,
  Cookie,
  HardDrive,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { IconCheck } from "@/components/icons/UiIcons";
import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCard,
  interactiveCardSlide,
  interactiveCardStat,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const updated = "November 18, 2026";

const toc = [
  { id: "introduction", label: "Introduction" },
  { id: "what-are-cookies", label: "What are cookies?" },
  { id: "categories", label: "Categories" },
  { id: "inventory", label: "Storage inventory" },
  { id: "not-used", label: "What we don't use" },
  { id: "manage", label: "Manage & clear" },
  { id: "updates", label: "Updates" },
  { id: "related", label: "Related policies" },
] as const;

const categories = [
  {
    id: "essential",
    title: "Strictly necessary",
    status: "active" as const,
    body: "Required to sign in and use your workspace. Cannot be disabled while using the app.",
  },
  {
    id: "functional",
    title: "Functional",
    status: "minimal" as const,
    body: "Remembers a URL you typed in this browser so you can rescan faster — stored locally only.",
  },
  {
    id: "analytics",
    title: "Analytics",
    status: "off" as const,
    body: "We do not run third-party analytics cookies on Analyzer today.",
  },
  {
    id: "marketing",
    title: "Marketing",
    status: "off" as const,
    body: "No ad networks, retargeting pixels, or cross-site profiling cookies.",
  },
];

const inventory = [
  {
    key: ACCESS_TOKEN_KEY,
    kind: "Local storage",
    type: "Essential",
    purpose: "Keeps you signed in while you use the dashboard and scanner.",
    duration: "Until you sign out or clear site data",
    provider: "AI Website Analyzer",
  },
  {
    key: REFRESH_TOKEN_KEY,
    kind: "Local storage",
    type: "Essential",
    purpose: "Renews your session without asking for your password on every visit.",
    duration: "Until you sign out or clear site data",
    provider: "AI Website Analyzer",
  },
  {
    key: "Last scanned URL (browser)",
    kind: "Local storage",
    type: "Functional",
    purpose: "Prefills the URL field on the marketing scanner in this browser only.",
    duration: "Until you clear site data",
    provider: "AI Website Analyzer",
  },
] as const;

const notUsed = [
  "Third-party advertising cookies",
  "Social media tracking pixels",
  "Cross-site marketing or data-broker IDs",
  "Analytics beacons (not deployed in V1)",
] as const;

const clearSteps = [
  { title: "Open site settings", body: "In your browser, open Privacy, Security, or Site data." },
  { title: "Pick this origin", body: "Select localhost or your live Analyzer domain." },
  { title: "Clear storage", body: "Remove cookies and local storage for that site only." },
  { title: "Sign in again", body: "Reload and log back in — essential keys are recreated." },
] as const;

const glanceStats = [
  { value: "Essential", label: "Only required storage", hint: "Auth tokens in your browser" },
  { value: "0", label: "Marketing cookies", hint: "No ad or retargeting IDs" },
  { value: "You", label: "In control", hint: "Sign out or wipe site data anytime" },
  { value: "Plain", label: "Written for humans", hint: "Updated before new trackers ship" },
] as const;

function CheckIcon() {
  return (
    <span className="mt-0.5 inline-flex text-[#111111]" aria-hidden>
      <IconCheck />
    </span>
  );
}

export function CookiesPolicyPage() {
  return (
    <>
      <section className="cookie-policy-hero hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-14 sm:pb-20 sm:pt-20">
        <div className="cookie-policy-hero__chips pointer-events-none absolute inset-0" aria-hidden />
        <Container className="relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <Reveal>
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-[#111111]/10 bg-white/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111]">
                  <Cookie className="h-3.5 w-3.5" {...lucideDefaults} />
                  Cookie policy
                </p>
                <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#111111] sm:text-[2.75rem] sm:leading-[1.08]">
                  How we use cookies&nbsp;&amp; browser storage
                </h1>
                <p className="mt-4 max-w-xl text-base leading-7 text-[#6b7280] sm:text-[17px]">
                  This page explains what Analyzer saves in your browser, what we deliberately do{" "}
                  <span className="font-medium text-[#111111]">not</span> use, and how you can clear
                  everything in a few clicks.
                </p>
                <p className="mt-3 text-sm text-[#6b7280]">Last updated {updated}</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {[
                    { label: "Essential only", tone: "bg-[#c4f542] text-[#111111]" },
                    { label: "No ad cookies", tone: "border border-[#e5e7eb] bg-white text-[#111111]" },
                    { label: "No tracking pixels", tone: "border border-[#e5e7eb] bg-white text-[#111111]" },
                  ].map((chip) => (
                    <span
                      key={chip.label}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold",
                        chip.tone,
                      )}
                    >
                      {chip.label}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div
                className={cn(
                  interactiveCard,
                  "cookie-preference-mock relative mx-auto max-w-md p-6 sm:p-7",
                )}
                aria-hidden
              >
                <div className={cardGlowOrb} />
                <div
                  className="cookie-preference-mock__badge pointer-events-none absolute -right-4 -top-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e5e7eb] bg-white shadow-md"
                  aria-hidden
                >
                  <Cookie className="h-7 w-7 text-[#111111]" {...lucideDefaults} />
                </div>
                <div className="relative flex items-center gap-2 border-b border-[#e5e7eb] pb-4">
                  <SlidersHorizontal className="h-5 w-5 text-[#111111]" {...lucideDefaults} />
                  <p className="text-sm font-semibold text-[#111111]">Cookie preferences</p>
                </div>
                <ul className="relative mt-5 space-y-4">
                  {categories.map((row) => (
                    <li
                      key={row.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-3 py-3 transition-colors duration-300 hover:border-[#111111]/15 hover:bg-white"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#111111]">{row.title}</p>
                        <p className="mt-0.5 text-[12px] leading-snug text-[#6b7280]">{row.body}</p>
                      </div>
                      <PreferenceToggle status={row.status} />
                    </li>
                  ))}
                </ul>
                <p className="relative mt-4 text-center text-[11px] text-[#6b7280]">
                  Illustration — Analyzer V1 has no cookie banner because we don&apos;t set marketing
                  cookies.
                </p>
                <div className={cardAccentLine} />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="border-y border-[#e5e7eb] bg-[#f4f5f3] py-12 sm:py-14">
        <Container>
          <Reveal className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6b7280]">
              At a glance
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {glanceStats.map((item, index) => (
              <Reveal key={item.label} delay={index * 70} className="h-full">
                <article className={cn(interactiveCardStat, "px-4 py-5 sm:px-5")}>
                  <p className="text-2xl font-semibold tracking-tight text-[#111111]">{item.value}</p>
                  <p className="mt-2 font-medium text-[#111111]">{item.label}</p>
                  <p className="mt-1 text-sm text-[#6b7280]">{item.hint}</p>
                  <div className={cn(cardAccentLine, "mx-auto mt-3 max-w-[3rem]")} aria-hidden />
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-16">
            <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                  On this page
                </p>
                <ul className="mt-3 flex flex-wrap gap-2 lg:block lg:space-y-1 lg:gap-0">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="cookie-toc-link inline-flex rounded-full border border-[#e5e7eb] bg-[#f4f5f3] px-3 py-1.5 text-sm text-[#111111] lg:block lg:rounded-md lg:border-0 lg:bg-transparent lg:px-0 lg:py-1.5 lg:text-[#6b7280]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </nav>

            <article className="max-w-3xl">
              <Reveal>
                <section id="introduction" className="scroll-mt-28">
                  <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#111111]">
                    <Cookie className="h-6 w-6 shrink-0" {...lucideDefaults} />
                    Introduction
                  </h2>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">
                    AI Website Analyzer (&quot;Analyzer&quot;) uses a small amount of{" "}
                    <strong className="font-medium text-[#111111]">browser storage</strong> so you can
                    stay signed in and use the product. We do not sell your data or load advertising
                    cookies on our marketing or app pages.
                  </p>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">
                    If we add optional analytics or marketing technologies in the future, we will update
                    this policy and describe them here before they go live.
                  </p>
                </section>
              </Reveal>

              <Reveal delay={60}>
                <section id="what-are-cookies" className="mt-12 scroll-mt-28">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
                    What are cookies?
                  </h2>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">
                    Cookies are small text files websites store in your browser.{" "}
                    <strong className="font-medium text-[#111111]">Local storage</strong> is similar:
                    key-value data kept on your device for a site. Both can remember settings or keep
                    you logged in.
                  </p>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">
                    Analyzer today relies mainly on local storage for authentication — not third-party
                    cookie domains.
                  </p>
                </section>
              </Reveal>

              <Reveal delay={80}>
                <section id="categories" className="mt-12 scroll-mt-28">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">
                    Cookie categories we recognize
                  </h2>
                  <p className="mt-3 text-[15px] leading-7 text-[#6b7280]">
                    Standard EU/UK-style buckets — so you know exactly what is on versus off.
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {categories.map((cat) => (
                      <CategoryCard key={cat.id} {...cat} />
                    ))}
                  </div>
                </section>
              </Reveal>

              <Reveal delay={100}>
                <section id="inventory" className="mt-12 scroll-mt-28">
                  <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#111111]">
                    <HardDrive className="h-6 w-6 shrink-0" {...lucideDefaults} />
                    Storage inventory
                  </h2>
                  <p className="mt-3 text-[15px] leading-7 text-[#6b7280]">
                    Every key we set in your browser for Analyzer V1:
                  </p>
                  <div className="cookie-inventory-table mt-6 overflow-hidden rounded-[1.5rem] border border-[#e5e7eb] bg-white shadow-[0_1px_0_rgba(17,17,17,0.04)]">
                    <div className="hidden grid-cols-[minmax(0,1.1fr)_0.75fr_0.6fr_minmax(0,1.2fr)_minmax(0,0.85fr)] gap-3 bg-[#111111] px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#c8d4b8] lg:grid">
                      <span>Name / key</span>
                      <span>Kind</span>
                      <span>Type</span>
                      <span>Purpose</span>
                      <span>Retention</span>
                    </div>
                    {inventory.map((row, index) => (
                      <div
                        key={row.key}
                        className={cn(
                          "grid gap-2 border-t border-[#e5e7eb] px-5 py-4 lg:grid-cols-[minmax(0,1.1fr)_0.75fr_0.6fr_minmax(0,1.2fr)_minmax(0,0.85fr)] lg:gap-3 lg:py-5",
                          index === 0 && "border-t-0 lg:border-t",
                        )}
                      >
                        <div>
                          <p className="text-sm font-medium text-[#111111] lg:hidden">Name / key</p>
                          <code className="mt-0.5 block text-[12px] text-[#111111] lg:mt-0">{row.key}</code>
                          <p className="mt-1 text-[11px] text-[#6b7280] lg:hidden">{row.provider}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#111111] lg:hidden">Kind</p>
                          <p className="text-sm text-[#6b7280]">{row.kind}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#111111] lg:hidden">Type</p>
                          <TypeBadge type={row.type} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#111111] lg:hidden">Purpose</p>
                          <p className="text-sm leading-6 text-[#6b7280]">{row.purpose}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#111111] lg:hidden">Retention</p>
                          <p className="text-sm text-[#6b7280]">{row.duration}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </Reveal>

              <Reveal delay={80}>
                <section id="not-used" className="mt-12 scroll-mt-28">
                  <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#111111]">
                    <Ban className="h-6 w-6 shrink-0" {...lucideDefaults} />
                    What we don&apos;t use
                  </h2>
                  <p className="mt-3 text-[15px] leading-7 text-[#6b7280]">
                    Our pages are not wrapped in trackers you didn&apos;t ask for:
                  </p>
                  <ul className="mt-5 space-y-3">
                    {notUsed.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[15px] leading-7 text-[#111111]">
                        <CheckIcon />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              </Reveal>

              <Reveal delay={100}>
                <section id="manage" className="mt-12 scroll-mt-28">
                  <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#111111]">
                    <Trash2 className="h-6 w-6 shrink-0" {...lucideDefaults} />
                    Manage &amp; clear storage
                  </h2>
                  <p className="mt-3 text-[15px] leading-7 text-[#6b7280]">
                    You can remove Analyzer data without emailing support. Signing out clears active
                    session tokens; clearing site data removes everything for this origin.
                  </p>
                  <ol className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2">
                    {clearSteps.map((step, index) => (
                      <li key={step.title} className={interactiveCardSlide}>
                        <div className={cardGlowOrb} aria-hidden />
                        <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-sm font-semibold text-[#f4f5f3]">
                          {index + 1}
                        </span>
                        <h3 className="relative mt-4 font-semibold text-[#111111]">{step.title}</h3>
                        <p className="relative mt-2 text-sm leading-6 text-[#6b7280]">{step.body}</p>
                        <div className={cardAccentLine} aria-hidden />
                      </li>
                    ))}
                  </ol>
                  <p className="mt-6 text-sm leading-6 text-[#6b7280]">
                    Account data stored on our servers is covered in the{" "}
                    <Link
                      href={ROUTES.privacy}
                      className="font-medium text-[#111111] underline decoration-[#111111]/30 underline-offset-4 hover:decoration-[#111111]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </section>
              </Reveal>

              <Reveal delay={60}>
                <section id="updates" className="mt-12 scroll-mt-28">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">Policy updates</h2>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">
                    We change this page when our use of cookies or local storage changes. The &quot;Last
                    updated&quot; date at the top reflects the latest revision. Material changes that add
                    non-essential cookies will be described here before activation.
                  </p>
                </section>
              </Reveal>

              <Reveal delay={80}>
                <section
                  id="related"
                  className="mt-12 scroll-mt-28 rounded-[1.5rem] border border-[#e5e7eb] bg-[#f4f5f3] px-6 py-8 sm:px-8"
                >
                  <h2 className="flex items-center gap-2 text-xl font-semibold text-[#111111]">
                    <ShieldCheck className="h-5 w-5" {...lucideDefaults} />
                    Related policies
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#6b7280]">
                    Cookies are one piece of how we handle data. Read the full picture below.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button href={ROUTES.privacy} variant="secondary" size="lg" className="bg-white sm:min-w-[11rem]">
                      Privacy policy
                    </Button>
                    <Button href={ROUTES.terms} variant="secondary" size="lg" className="bg-white sm:min-w-[11rem]">
                      Terms of use
                    </Button>
                  </div>
                </section>
              </Reveal>
            </article>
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

function PreferenceToggle({ status }: { status: "active" | "minimal" | "off" }) {
  if (status === "active") {
    return (
      <span className="shrink-0 rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#f4f5f3]">
        Always on
      </span>
    );
  }
  if (status === "minimal") {
    return (
      <span
        className="relative h-6 w-11 shrink-0 rounded-full bg-[#c4f542] shadow-inner"
        title="Functional storage"
      >
        <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm" />
      </span>
    );
  }
  return (
    <span
      className="relative h-6 w-11 shrink-0 rounded-full bg-[#e5e7eb]"
      title="Not used"
    >
      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm" />
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  const essential = type === "Essential";
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        essential ? "bg-[#111111] text-[#f4f5f3]" : "border border-[#e5e7eb] bg-white text-[#111111]",
      )}
    >
      {type}
    </span>
  );
}

function CategoryCard({
  title,
  status,
  body,
}: {
  id: string;
  title: string;
  status: "active" | "minimal" | "off";
  body: string;
}) {
  return (
    <div
      className={cn(
        interactiveCard,
        "p-4 transition-[border-color,transform] duration-300 hover:-translate-y-0.5",
        status === "off" && "opacity-90",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#111111]">{title}</p>
        <PreferenceToggle status={status} />
      </div>
      <p className="mt-2 text-sm leading-6 text-[#6b7280]">{body}</p>
    </div>
  );
}