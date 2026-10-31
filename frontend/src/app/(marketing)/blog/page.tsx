import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { MarketingBlogIndex } from "@/components/marketing/MarketingBlogIndex";
import { RevealHero } from "@/components/motion/Reveal";
import { BLOG_POSTS, getFeaturedPost, getPublishedPosts } from "@/data/blogPosts";
import { toHeadingCase } from "@/lib/headingCase";

export default function BlogPage() {
  const featured = getFeaturedPost();
  const rest = getPublishedPosts();

  return (
    <>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-14 pt-16 sm:pb-16 sm:pt-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <Container className="relative z-10 text-center">
          <RevealHero delay={0} as="p" className="inline-flex items-center rounded-full border border-[#e5e7eb] bg-white px-3 py-1 text-xs font-medium text-[#6b7280]">
            Engineering &amp; technical search blog
          </RevealHero>
          <RevealHero delay={90} as="h1" className="mx-auto mt-5 max-w-4xl text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
            {toHeadingCase("Actionable guides for modern web developers")}
          </RevealHero>
          <RevealHero delay={180} as="p" className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6b7280] sm:text-lg">
            In-depth notes on crawl readiness, Core Web Vitals, accessibility audits, and shipping fixes
            with Analyzer&apos;s 5-pillar reports.
          </RevealHero>
        </Container>
      </section>

      <MarketingBlogIndex featured={featured} posts={rest} totalCount={BLOG_POSTS.length} />

      <MarketingAuditCta
        title="Ready to test your site's technical health?"
        description="Run Analyzer's free 5-pillar scan — search visibility, performance, accessibility, UI/UX, and security signals with no credit card."
      />
    </>
  );
}