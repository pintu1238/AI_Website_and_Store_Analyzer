import type { ReactNode } from "react";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

type BlogArticleProps = {
  title: string;
  category: string;
  date: string;
  readMinutes: number;
  author: string;
  children: ReactNode;
};

export function BlogArticle({
  title,
  category,
  date,
  readMinutes,
  author,
  children,
}: BlogArticleProps) {
  return (
    <article>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden border-b border-[#e5e7eb] pb-12 pt-16 sm:pb-16 sm:pt-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="hero-orb hero-orb-1" />
        </div>
        <Container className="relative z-10 max-w-3xl">
          <Link
            href={ROUTES.blog}
            className="text-sm font-medium text-[#6b7280] hover:text-[#111111]"
          >
            ← Back to blog
          </Link>
          <p className="mt-6 inline-flex rounded-full bg-[#c4f542] px-3 py-1 text-xs font-semibold text-[#111111]">
            {category}
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-sm text-[#6b7280]">
            {author} · {date} · {readMinutes} min read
          </p>
        </Container>
      </section>
      <section className="py-12 sm:py-16">
        <Container className="max-w-3xl">
          <div className="space-y-5 text-[15px] leading-7 text-[#6b7280]">{children}</div>
          <div className="marketing-card mt-12 rounded-[1.75rem] border border-[#e5e7eb] bg-[#f4f5f3] px-6 py-8 text-center sm:px-10">
            <h2 className="text-lg font-semibold text-[#111111]">Run the same checks on your URL</h2>
            <p className="mt-2 text-sm text-[#6b7280]">
              Paste a public homepage into Analyzer for search visibility, performance, and accessibility in one
              report.
            </p>
            <Button href="/#analyze" size="md" className="mt-5">
              Analyze website →
            </Button>
          </div>
        </Container>
      </section>
    </article>
  );
}