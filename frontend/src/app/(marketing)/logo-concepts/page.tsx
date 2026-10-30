import Link from "next/link";
import Image from "next/image";
import { Download, Palette, Sparkles } from "lucide-react";

import { LOGO_CONCEPTS, type LogoConceptMeta } from "@/components/brand/logoConcepts/LogoConceptLockups";
import { Container } from "@/components/layout/Container";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Logo concepts · Brand picker",
  description: "Six alternate logo directions without the AI-Analyzer wordmark.",
};

export default function LogoConceptsPage() {
  return (
    <div className="bg-[#f4f5f3] pb-16 sm:pb-20">
      <section className="border-b border-[#e5e7eb] bg-white">
        <Container size="wide" className="section-y">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#6b7280]">
            <Palette className="h-4 w-4 text-[#111111]" {...lucideDefaults} />
            {toHeadingCase("Brand exploration")}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
            {toHeadingCase("Six logo directions — no AI-Analyzer text")}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6b7280] sm:text-[15px]">
            Har concept par naya product naam aur tagline hai — kahin bhi &quot;AI-Analyzer&quot; nahi
            likha. Marks transparent SVG hain lime + charcoal palette mein. Jo pasand aaye uska number
            (01–06) bata dena, hum site par laga denge.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={ROUTES.home} variant="secondary" size="sm">
              {toHeadingCase("Back to home")}
            </Button>
          </div>
        </Container>
      </section>

      <Container size="wide" className="mt-10">
        <div className="grid gap-6 lg:grid-cols-2">
          {LOGO_CONCEPTS.map((concept) => (
            <ConceptCard key={concept.id} concept={concept} />
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-[#6b7280]">
          Live site uses <strong className="text-[#111111]">SignalCart</strong> (concept 05).
        </p>
      </Container>
    </div>
  );
}

function ConceptCard({ concept }: { concept: LogoConceptMeta }) {
  const Lockup = concept.Lockup;
  return (
    <article className="overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white shadow-[0_12px_40px_rgba(17,17,17,0.05)]">
      <div className="border-b border-[#e5e7eb] bg-gradient-to-br from-white via-[#f4f5f3] to-[#eef6c4]/50 px-6 py-8 sm:px-8">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
          <Sparkles className="h-3.5 w-3.5" {...lucideDefaults} />
          Concept {concept.id}
        </p>
        <h2 className="mt-2 text-xl font-semibold text-[#111111]">{concept.title}</h2>
        <p className="mt-1 text-sm text-[#6b7280]">{concept.description}</p>
        <div className="mt-6 flex min-h-[5rem] items-center rounded-2xl border border-[#e5e7eb] bg-white px-5 py-4">
          <Lockup className="h-[3.25rem] sm:h-14" />
        </div>
      </div>

      <div className="grid gap-px bg-[#e5e7eb] sm:grid-cols-3">
        <PreviewTile label="On white" stageClassName="bg-white">
          <Lockup className="h-12 sm:h-14" />
        </PreviewTile>
        <PreviewTile label="On dark" stageClassName="bg-[#111111]">
          <Lockup tone="light" className="h-12 sm:h-14" />
        </PreviewTile>
        <PreviewTile label="Mark only" stageClassName="bg-[#f4f5f3]">
          <Image
            src={concept.markHref}
            alt=""
            width={80}
            height={80}
            className="h-20 w-20 object-contain"
          />
        </PreviewTile>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-[#e5e7eb] bg-[#fafaf9] px-6 py-4 sm:px-8">
        <Link
          href={concept.markHref}
          download
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-4 text-xs font-semibold text-[#111111] transition hover:border-[#c4f542]/60 hover:bg-[#eef6c4]"
        >
          <Download className="h-3.5 w-3.5" {...lucideDefaults} />
          {toHeadingCase("Download mark")}
        </Link>
        <Link
          href={concept.lockupHref}
          download
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#c4f542] px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#b0e030]"
        >
          <Download className="h-3.5 w-3.5" {...lucideDefaults} />
          {toHeadingCase("Download lockup")}
        </Link>
      </div>
    </article>
  );
}

function PreviewTile({
  label,
  stageClassName,
  children,
}: {
  label: string;
  stageClassName: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 bg-white p-5 sm:p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
        {toHeadingCase(label)}
      </p>
      <div
        className={cn(
          "flex min-h-[6.5rem] items-center justify-center rounded-xl px-4 py-5",
          stageClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}