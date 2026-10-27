"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCardLink,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import type { BlogPost } from "@/data/blogPosts";
import { blogPostHref } from "@/data/blogPosts";
import { toHeadingCase } from "@/lib/headingCase";

function CategoryChip({ label }: { label: string }) {
  return (
    <span className="inline-flex rounded-full bg-[#c4f542] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#111111]">
      {label}
    </span>
  );
}

function PostMeta({ author, date, readMinutes }: { author: string; date: string; readMinutes: number }) {
  return (
    <p className="text-xs font-medium text-[#6b7280]">
      {author} · {date} · {readMinutes} min read
    </p>
  );
}

type MarketingBlogIndexProps = {
  featured: BlogPost;
  posts: BlogPost[];
  totalCount: number;
};

export function MarketingBlogIndex({ featured, posts, totalCount }: MarketingBlogIndexProps) {
  return (
    <>
      <section className="border-y border-[#e5e7eb] bg-white py-14 sm:py-16" aria-label="Featured article">
        <Container>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#6b7280]">Featured</p>
          <Reveal delay={60}>
            <Link
              href={blogPostHref(featured.slug)}
              className="group mt-6 block overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-[#f4f5f3] transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-[#c4f542]/55 hover:shadow-[0_28px_56px_rgba(17,17,17,0.09)]"
            >
              <div className={cardGlowOrb} aria-hidden />
              <div className="relative grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="border-b border-[#e5e7eb] p-8 sm:p-10 lg:border-b-0 lg:border-r">
                  <CategoryChip label={featured.category} />
                  <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#111111] transition group-hover:text-[#111111] sm:text-3xl">
                    {toHeadingCase(featured.title)}
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-[#6b7280] sm:text-[15px]">{featured.excerpt}</p>
                  <PostMeta
                    author={featured.author}
                    date={featured.date}
                    readMinutes={featured.readMinutes}
                  />
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#111111]">
                    Read article
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
                <div className="flex flex-col justify-center bg-gradient-to-br from-[#eef6c4] via-white to-[#f4f5f3] p-8 transition-colors duration-500 group-hover:from-[#c4f542]/25 sm:p-10">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
                    Pre-launch workflow
                  </p>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-[#111111]">
                    <li>Metadata &amp; canonical integrity</li>
                    <li>Crawler access &amp; indexability</li>
                    <li>Rendered HTML vs source</li>
                    <li>One Analyzer scan after deploy</li>
                  </ul>
                </div>
              </div>
            </Link>
          </Reveal>
        </Container>
      </section>

      <section className="bg-[#f4f5f3] py-16 sm:py-20" aria-label="All published guides">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("All published guides")}
            </h2>
            <p className="mt-3 text-[#6b7280]">
              {totalCount} articles on search, speed, and accessibility — written for teams who ship.
            </p>
          </Reveal>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <li key={post.slug}>
                <Reveal delay={index * 70} className="h-full">
                  <Link href={blogPostHref(post.slug)} className={interactiveCardLink}>
                    <CardGlow />
                    <CategoryChip label={post.category} />
                    <h3 className="mt-3 text-lg font-semibold leading-snug text-[#111111]">
                      {toHeadingCase(post.title)}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[#6b7280]">{post.excerpt}</p>
                    <PostMeta author={post.author} date={post.date} readMinutes={post.readMinutes} />
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#111111]">
                      Read guide
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <div className={cardAccentLine} aria-hidden />
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

function CardGlow() {
  return <div className={cardGlowOrb} aria-hidden />;
}