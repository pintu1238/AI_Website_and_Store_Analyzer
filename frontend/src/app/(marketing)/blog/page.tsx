import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import {
  BLOG_POSTS,
  blogPostHref,
  getFeaturedPost,
  getPublishedPosts,
} from "@/data/blogPosts";
import { ROUTES } from "@/constants/routes";

function CategoryChip({ label }: { label: string }) {
  return (
    <span className="inline-flex rounded-full bg-[#e6e9e0] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#505b3b]">
      {label}
    </span>
  );
}

function PostMeta({ author, date, readMinutes }: { author: string; date: string; readMinutes: number }) {
  return (
    <p className="text-xs font-medium text-[#7a8476]">
      {author} · {date} · {readMinutes} min read
    </p>
  );
}

export default function BlogPage() {
  const featured = getFeaturedPost();
  const rest = getPublishedPosts();

  return (
    <>
      <section className="hero-mesh overflow-hidden pb-14 pt-16 sm:pb-16 sm:pt-24">
        <Container className="text-center">
          <p className="inline-flex items-center rounded-full border border-[#1b211814] bg-white px-3 py-1 text-xs font-medium text-[#687064]">
            Engineering &amp; technical SEO blog
          </p>
          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-5xl">
            Actionable guides for modern web developers
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#687064] sm:text-lg">
            In-depth notes on technical SEO, Core Web Vitals, accessibility audits, and shipping fixes
            with Analyzer&apos;s 5-pillar reports.
          </p>
        </Container>
      </section>

      <section className="border-y border-[#1b211814] bg-white py-14 sm:py-16" aria-label="Featured article">
        <Container>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#687064]">Featured</p>
          <Link
            href={blogPostHref(featured.slug)}
            className="group mt-6 block overflow-hidden rounded-[1.75rem] border border-[#1b211814] bg-[#f7f9f4] transition hover:border-[#505b3b]/50 hover:shadow-lg hover:shadow-[#1b2118]/5"
          >
            <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="border-b border-[#1b211814] p-8 sm:p-10 lg:border-b-0 lg:border-r">
                <CategoryChip label={featured.category} />
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#1b2118] transition group-hover:text-[#505b3b] sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#687064] sm:text-[15px]">
                  {featured.excerpt}
                </p>
                <PostMeta
                  author={featured.author}
                  date={featured.date}
                  readMinutes={featured.readMinutes}
                />
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1b2118]">
                  Read article
                  <span aria-hidden className="transition group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </div>
              <div className="flex flex-col justify-center bg-gradient-to-br from-[#e6e9e0] via-white to-[#f7f9f4] p-8 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">
                  Pre-launch workflow
                </p>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-[#1b2118]">
                  <li>Metadata &amp; canonical integrity</li>
                  <li>Crawler access &amp; indexability</li>
                  <li>Rendered HTML vs source</li>
                  <li>One Analyzer scan after deploy</li>
                </ul>
              </div>
            </div>
          </Link>
        </Container>
      </section>

      <section className="bg-[#f7f9f4] py-16 sm:py-20" aria-label="All published guides">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">All published guides</h2>
            <p className="mt-3 text-[#687064]">
              {BLOG_POSTS.length} articles on SEO, speed, and accessibility — written for teams who
              ship.
            </p>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((post) => (
              <li key={post.slug}>
                <Link
                  href={blogPostHref(post.slug)}
                  className="group flex h-full flex-col rounded-3xl border border-[#1b211814] bg-white p-6 shadow-sm shadow-[#1b2118]/5 transition hover:border-[#505b3b]/45"
                >
                  <CategoryChip label={post.category} />
                  <h3 className="mt-3 text-lg font-semibold leading-snug text-[#1b2118] group-hover:text-[#505b3b]">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#687064]">{post.excerpt}</p>
                  <PostMeta author={post.author} date={post.date} readMinutes={post.readMinutes} />
                  <span className="mt-4 text-xs font-semibold text-[#1b2118]">Read guide →</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div className="rounded-[2rem] bg-[#1b2118] px-8 py-12 text-center text-white sm:px-12">
            <h2 className="text-3xl font-semibold tracking-tight">
              Ready to test your site&apos;s technical health?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-white/70 sm:text-base">
              Run Analyzer&apos;s free 5-pillar scan — SEO, performance, accessibility, UI/UX, and
              security signals with no credit card.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href="/#analyze" size="lg">
                Run free audit →
              </Button>
              <Button href={ROUTES.signup} variant="secondary" size="lg" className="border-white/20 bg-white/10 text-white hover:bg-white/15">
                Create account
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}