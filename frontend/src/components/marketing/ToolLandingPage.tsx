import Link from "next/link";

import { ToolFactorIcon, type ToolFactorSet } from "@/components/icons/ToolFactorIcons";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { BLOG_POSTS, blogPostHref } from "@/data/blogPosts";
import { ROUTES } from "@/constants/routes";

import { FaqAccordion } from "./FaqAccordion";
import { HeroScanForm } from "./HeroScanForm";
import { ToolBreadcrumbs } from "./ToolBreadcrumbs";

export type ToolFactor = {
  key: string;
  title: string;
  body: string;
};

export type ToolLandingContent = {
  breadcrumb: string;
  badge: string;
  title: string;
  intro: string;
  scanTitle: string;
  scanSubtitle: string;
  whyTitle: string;
  whyParagraphs: [string, string];
  factorsTitle: string;
  factorSet: ToolFactorSet;
  factors: ToolFactor[];
  interpretTitle: string;
  interpretParagraphs: string[];
  faqTitle: string;
  faqs: { question: string; answer: string }[];
  relatedTitle: string;
  relatedSlugs: string[];
  ctaTitle: string;
  ctaBody: string;
};

export function ToolLandingPage({ content }: { content: ToolLandingContent }) {
  const related = content.relatedSlugs
    .map((slug) => BLOG_POSTS.find((post) => post.slug === slug))
    .filter((post): post is (typeof BLOG_POSTS)[number] => Boolean(post));

  return (
    <div>
      <section className="hero-mesh pb-14 pt-12 sm:pb-16 sm:pt-16">
        <Container className="max-w-4xl">
          <ToolBreadcrumbs current={content.breadcrumb} />
          <p className="mt-6 inline-flex items-center rounded-full border border-[#1b211814] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#637a1c]">
            {content.badge}
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-[2.6rem] sm:leading-tight">
            {content.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#687064]">{content.intro}</p>

          <div className="mt-10 rounded-[1.75rem] border border-[#1b211814]/60 bg-white/90 p-6 shadow-[0_22px_60px_rgba(27,33,24,0.08)] backdrop-blur sm:p-8">
            <h2 className="text-center text-xl font-semibold text-[#1b2118]">{content.scanTitle}</h2>
            <p className="mt-2 text-center text-sm text-[#687064]">{content.scanSubtitle}</p>
            <div className="mt-6">
              <HeroScanForm />
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <Container className="max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">{content.whyTitle}</h2>
          <p className="mt-4 text-sm leading-7 text-[#687064]">{content.whyParagraphs[0]}</p>
          <p className="mt-4 text-sm leading-7 text-[#687064]">{content.whyParagraphs[1]}</p>
        </Container>
      </section>

      <section className="bg-[#f7f9f4] py-14 sm:py-16">
        <Container>
          <h2 className="text-center text-2xl font-semibold tracking-tight text-[#1b2118]">
            {content.factorsTitle}
          </h2>
          <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">
            {content.factors.map((factor, index) => (
              <article
                key={factor.key}
                className="rounded-3xl border border-[#1b211814] bg-white p-6 shadow-sm transition hover:shadow-[0_12px_36px_rgba(27,33,24,0.07)]"
              >
                <ToolFactorIcon set={content.factorSet} factor={factor.key} styleIndex={index} />
                <h3 className="mt-4 text-lg font-semibold text-[#1b2118]">{factor.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{factor.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <Container className="max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">{content.interpretTitle}</h2>
          {content.interpretParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="mt-4 text-sm leading-7 text-[#687064]">
              {paragraph}
            </p>
          ))}
          <Button href={ROUTES.signup} className="mt-8" size="md">
            Create free account
          </Button>
        </Container>
      </section>

      <section className="bg-[#f7f9f4] py-14 sm:py-16">
        <Container className="max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118]">{content.faqTitle}</h2>
          <div className="mt-8">
            <FaqAccordion items={content.faqs} />
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <h2 className="text-center text-2xl font-semibold tracking-tight text-[#1b2118]">
            {content.relatedTitle}
          </h2>
          <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-2">
            {related.map((post) => (
              <Link
                key={post.slug}
                href={blogPostHref(post.slug)}
                className="rounded-3xl border border-[#1b211814] bg-[#f7f9f4] p-6 transition hover:border-[#505b3b]/40 hover:bg-white hover:shadow-md"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-[#637a1c]">{post.category}</p>
                <h3 className="mt-2 text-lg font-semibold text-[#1b2118]">{post.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{post.excerpt}</p>
                <span className="mt-4 inline-flex text-sm font-semibold text-[#1b2118]">Read guide →</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#1b2118] py-14 text-[#f7f9f4] sm:py-16">
        <Container className="max-w-3xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{content.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#c8f542]/90">{content.ctaBody}</p>
          <div className="mx-auto mt-8 max-w-xl">
            <HeroScanForm compact />
          </div>
        </Container>
      </section>
    </div>
  );
}