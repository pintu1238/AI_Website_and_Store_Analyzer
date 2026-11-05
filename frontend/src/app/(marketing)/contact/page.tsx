import type { Metadata } from "next";
import {
  Check,
  Clock3,
  Handshake,
  Lock,
  Mail,
  MessageSquare,
  ScanSearch,
  Send,
  ShieldCheck,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Reveal, RevealHero } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { APP_NAME, CONTACT_EMAIL } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

import { ContactForm } from "./ContactForm";
import "./contact-responsive.css";

export const metadata: Metadata = {
  title: "Contact Us | SignalCart",
  description:
    "Write to SignalCart about an audit, a privacy request, or a partnership. We read notes about public storefront scans.",
};

const include = [
  "The storefront URL you scanned.",
  "The page that looked wrong — home, product, or cart.",
  "What the report said, in one sentence.",
];

const infoRows = [
  {
    label: "Direct email",
    body: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    Icon: Mail,
  },
  {
    label: "Audits and accounts",
    body: "Tell us the storefront URL and what looked wrong in the report. Account questions are fastest from the email on your workspace.",
    Icon: ScanSearch,
  },
  {
    label: "Privacy requests",
    body: "Ask for a copy of your saved reports or for the workspace to be deleted. We only scan pages a shopper can already open.",
    Icon: ShieldCheck,
  },
  {
    label: "Partnerships",
    body: "Agencies and app teams can write with the stores you want scored and how you would use the checklist.",
    Icon: Handshake,
  },
  {
    label: "Hours",
    body: "We reply to everything, in the order it arrives.",
    Icon: Clock3,
  },
];

const nextSteps = [
  {
    index: "01",
    title: "You send it",
    body: "Send opens your email app with the note already filled in. Nothing is saved on this page until you hit send in your mail client.",
    Icon: Send,
  },
  {
    index: "02",
    title: "We read it properly",
    body: "We read notes about public storefront scans, accounts, and privacy requests — then reply at the email you give us.",
    Icon: MessageSquare,
  },
  {
    index: "03",
    title: "You get a clear next step",
    body: "Audit help, a privacy action, or a partnership reply — with the storefront URL and report detail you included.",
    Icon: Check,
  },
];

export default function ContactPage() {
  return (
    <div className="contact-ref">
      <section className="contact-hero mkt-band--black relative overflow-hidden">
        <div className="contact-hero__grid pointer-events-none absolute inset-0" aria-hidden />
        <Container size="wide" className="relative z-10">
          <RevealHero className="mx-auto max-w-3xl text-center">
            <p className="contact-pill inline-flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" aria-hidden />
              Contact us
            </p>
            <h1 className="contact-hero__title">
              {toHeadingCase("Contact us")}{" "}
              <span>{toHeadingCase("Send a note")}</span>
            </h1>
            <p className="contact-hero__lede">
              Questions about a {APP_NAME} scan, your account, or a privacy request. Send a note and
              we will reply at the email you give us.
            </p>
          </RevealHero>
        </Container>
      </section>

      <section className="contact-page mkt-band--muted relative z-10">
        <Container size="wide">
          <div className="contact-page__layout">
            <RevealHero delay={80} className="min-w-0">
              <ContactForm />
            </RevealHero>

            <RevealHero delay={160} className="min-w-0">
              <aside className="contact-aside">
                <h2 className="contact-aside__title">{toHeadingCase("Contact information")}</h2>

                <ul className="contact-aside__list">
                  {infoRows.map((row) => (
                    <li key={row.label}>
                      <span className="contact-aside__ico" aria-hidden>
                        <row.Icon className="h-4 w-4" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <p className="contact-aside__label">{toHeadingCase(row.label)}</p>
                        {"href" in row && row.href ? (
                          <a href={row.href} className="contact-aside__mail">
                            {row.body}
                          </a>
                        ) : (
                          <p className="contact-aside__body">{row.body}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="contact-aside__include">
                  <p className="contact-aside__kicker">{toHeadingCase("What to include")}</p>
                  <ul>
                    {include.map((item) => (
                      <li key={item}>
                        <span aria-hidden>
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="contact-aside__privacy">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>
                    How we handle saved reports is on the{" "}
                    <a href={ROUTES.privacy}>{toHeadingCase("privacy policy")}</a>.
                  </span>
                </p>
              </aside>
            </RevealHero>
          </div>
        </Container>
      </section>

      <section className="contact-next mkt-band--black relative overflow-hidden">
        <div className="contact-hero__grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <Container size="wide" className="relative z-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="contact-pill contact-pill--muted">After you send it</p>
            <h2 className="contact-section-title">{toHeadingCase("What happens next")}</h2>
            <p className="contact-section-lede">
              Your note goes to {CONTACT_EMAIL}. We reply at the email you give us.
            </p>
          </Reveal>

          <ol className="contact-steps">
            {nextSteps.map((step, index) => (
              <Reveal key={step.index} delay={index * 90} className="h-full">
                <li className="contact-step">
                  <div className="contact-step__top">
                    <span className="contact-aside__ico" aria-hidden>
                      <step.Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    <span className="contact-step__n">{step.index}</span>
                  </div>
                  <h3>{toHeadingCase(step.title)}</h3>
                  <p>{step.body}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      <section className="contact-cta mkt-band--muted relative overflow-hidden">
        <div className="contact-hero__grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <Container size="wide" className="relative z-10">
          <Reveal className="mx-auto max-w-2xl text-center" variant="scale">
            <h2 className="contact-hero__title contact-hero__title--sm">
              {toHeadingCase("Would rather just scan?")}{" "}
              <span>{toHeadingCase("Analyze a storefront.")}</span>
            </h2>
            <p className="contact-section-lede">
              Paste a public Shopify URL, get a health mark and ranked fixes — free to start, no
              credit card required.
            </p>
            <div className="contact-cta__actions">
              <Button href={ROUTES.home + "#analyze"} size="lg">
                {toHeadingCase("Analyze a storefront")} →
              </Button>
              <Button href={ROUTES.sampleReport} variant="secondary" size="lg">
                {toHeadingCase("View a sample report")}
              </Button>
            </div>
            <p className="contact-cta__note">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
              Free to start · No credit card required
            </p>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
