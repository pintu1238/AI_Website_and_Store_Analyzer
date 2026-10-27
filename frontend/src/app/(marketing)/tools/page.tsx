import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { MarketingToolsGrid } from "@/components/marketing/MarketingToolsGrid";
import { Container } from "@/components/layout/Container";
import { TOOL_LINKS } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

export default function ToolsPage() {
  return (
    <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-14 sm:pb-20 sm:pt-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>
      <Container className="relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-[#111111]">
            {toHeadingCase("Website intelligence tools")}
          </h1>
          <p className="mt-4 text-[#6b7280]">
            Purpose-built landing tools for search visibility, speed, accessibility, UX, and release QA — plus a
            Shopify conversion checklist in the app dashboard.
          </p>
        </div>

        <section className="mx-auto mt-12 max-w-3xl rounded-[2rem] border border-[#e5e7eb] bg-white/90 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] sm:p-8">
          <h2 className="text-center text-xl font-semibold text-[#111111]">
            {toHeadingCase("Run a unified website audit")}
          </h2>
          <p className="mt-2 text-center text-sm text-[#6b7280]">
            Enter any public URL — marketing tools and the in-app scanner share the same workspace.
          </p>
          <HeroScanForm />
        </section>

        <MarketingToolsGrid />
        <p className="sr-only">{TOOL_LINKS.length} tools in directory</p>
      </Container>
    </section>
  );
}