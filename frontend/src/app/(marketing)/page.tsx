import Link from "next/link";

import { CapabilitiesSection } from "@/components/marketing/CapabilitiesSection";
import { PlatformProperties } from "@/components/marketing/PlatformProperties";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { ReportPreview } from "@/components/marketing/ReportPreview";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { APP_NAME, APP_TAGLINE } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

const steps = [
  {
    title: "Enter Shopify store URL",
    body: "Paste any public Shopify store homepage URL to start a scan.",
  },
  {
    title: "Crawl home, product, and cart",
    body: "We prioritize conversion pages, then run the 21-point checklist engines.",
  },
  {
    title: "Review checklist score & fixes",
    body: "See ✅/❌ by group — urgency, trust, product page, and site & cart.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero-mesh border-b border-[var(--border)] py-16 sm:py-24">
        <Container className="text-center">
          <p className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
            {APP_NAME} · 21 conversion checklist points
          </p>
          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-semibold tracking-tight text-[var(--foreground)] sm:text-6xl">
            {APP_NAME}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-[var(--muted)] sm:text-lg">
            {APP_TAGLINE}. Score urgency, trust, product-page, and cart signals
            in one store audit dashboard.
          </p>

          <HeroScanForm />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button href={ROUTES.signup} size="md">
              Start free
            </Button>
            <Button href={ROUTES.login} variant="secondary" size="md">
              Login
            </Button>
          </div>
        </Container>
      </section>

      <ReportPreview />

      <PlatformProperties />

      <CapabilitiesSection />

      <section id="how-it-works" className="py-16 sm:py-20">
        <Container>
          <h2 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
            How it works
          </h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary-soft)] text-sm font-semibold text-[var(--primary)]">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-medium text-[var(--foreground)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{step.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-500 p-8 text-center text-white sm:p-12">
            <h2 className="text-2xl font-semibold sm:text-3xl">
              Audit your Shopify store conversion readiness
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-blue-100 sm:text-base">
              Create an account, scan a store URL, and open the checklist report
              for urgency, trust, PDP, and cart gaps.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={ROUTES.signup}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                Create account
              </Link>
              <Link
                href={ROUTES.scanner}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/40 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Open scanner
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
