import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { MarketingToolsGrid } from "@/components/marketing/MarketingToolsGrid";
import { Container } from "@/components/layout/Container";
import { NAV_TOOL_LINKS } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

export default function ToolsPage() {
  const toolCount = NAV_TOOL_LINKS.filter((link) => link.href !== "/tools").length;

  return (
    <section className="mkt-band--black hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-14 sm:pb-20 sm:pt-16">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>
      <Container className="relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="home-title !mt-0 text-4xl sm:text-5xl">
            {toHeadingCase("Website intelligence tools")}
          </h1>
          <p className="home-lede">
            The same tools from the header menu — UI/UX review, performance, and search visibility —
            plus a unified audit you can run below.
          </p>
        </div>

        <section className="home-surface home-panel mx-auto mt-12 max-w-3xl rounded-[1.75rem] border border-[#e5e7eb] bg-white p-6 sm:p-8">
          <h2 className="text-center text-xl font-semibold text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase("Run a unified website audit")}
          </h2>
          <p className="mt-2 text-center text-sm text-[#6b7280] dark:text-[#d4d4d8]">
            Enter any public URL — marketing tools and the in-app scanner share the same workspace.
          </p>
          <HeroScanForm />
        </section>

        <MarketingToolsGrid />
        <p className="sr-only">{toolCount} tools in directory</p>
      </Container>
    </section>
  );
}
