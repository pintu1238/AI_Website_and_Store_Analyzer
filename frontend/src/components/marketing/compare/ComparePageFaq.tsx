import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { APP_NAME } from "@/constants/app";
import {
  toolLandingFaqAccordionClass,
  toolLandingFaqBand,
  toolLandingFaqShell,
} from "@/components/marketing/toolLandingSectionStyles";
import { formatAuditNarrative } from "@/lib/headingCase";

const FAQS = [
  {
    question: "Do I need both a specialist tool and the audit?",
    answer: `Often yes. Lighthouse, PageSpeed, and WAVE answer narrow questions well. ${APP_NAME} is for when you want one ranked list across search visibility, speed, accessibility, and UI/UX on the same public URL.`,
  },
  {
    question: "Does this replace Lighthouse or WAVE?",
    answer: `No. Keep specialist tools for lab tuning, field CWV, or overlay-style accessibility review. Use ${APP_NAME} when you need a shared report and history for the whole site, not one pillar alone.`,
  },
  {
    question: "Which comparison guide should I open first?",
    answer:
      "Start with the tool your team already runs — speed teams with PageSpeed, accessibility with WAVE, engineering with Lighthouse. The matrix above shows overlap at a glance.",
  },
  {
    question: "Can I audit any public website?",
    answer:
      "Yes. Paste any URL you are allowed to test. E-commerce and marketing sites are common, but the engine is built for general public pages.",
  },
] as const;

export function ComparePageFaq() {
  return (
    <section className={toolLandingFaqBand} aria-labelledby="compare-faq-heading">
      <Container className="max-w-3xl">
        <Reveal className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
            {formatAuditNarrative("Questions")}
          </p>
          <h2
            id="compare-faq-heading"
            className="mt-2 text-2xl font-semibold text-[#111111] dark:text-[#fafafa]"
          >
            {formatAuditNarrative("Compare tools FAQ")}
          </h2>
        </Reveal>
        <Reveal delay={80} className="mt-8">
          <div className={toolLandingFaqShell}>
            <FaqAccordion items={[...FAQS]} className={toolLandingFaqAccordionClass} />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}