import { Container } from "@/components/layout/Container";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { Reveal } from "@/components/motion/Reveal";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const DEFAULT_TITLE = "Ready to audit your website?";
const DEFAULT_DESCRIPTION =
  "Diagnose hidden issues, improve speed and search visibility, and get a clear list of what to fix first.";

export type MarketingAuditCtaProps = {
  title?: string;
  description?: string;
  className?: string;
  sectionClassName?: string;
  /** When true, only the inner card (no outer section + container). */
  embedded?: boolean;
};

export function MarketingAuditCta({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  className,
  sectionClassName,
  embedded = false,
}: MarketingAuditCtaProps) {
  const card = (
    <Reveal
      variant="scale"
      className={cn(
        "cta-glow group/cta rounded-[2rem] bg-[#111111] px-8 py-12 text-center text-white dark:bg-[#0a0a0a] sm:px-12",
        className,
      )}
    >
      <h2 className="relative z-10 text-3xl font-semibold tracking-tight transition-colors duration-300">
        {formatAuditNarrative(title)}
      </h2>
      <p className="cta-glow__sub relative z-10 mx-auto mt-3 max-w-2xl text-sm text-white/70 transition-colors duration-300 sm:text-base">
        {formatAuditNarrative(description)}
      </p>
      <div className="relative z-10 mx-auto mt-8 w-full max-w-2xl">
        <HeroScanForm compact />
      </div>
    </Reveal>
  );

  if (embedded) return card;

  return (
    <section
      className={cn(
        sectionClassName ?? "home-band--black section-y bg-white dark:bg-[#0a0a0a]",
      )}
    >
      <Container>{card}</Container>
    </section>
  );
}