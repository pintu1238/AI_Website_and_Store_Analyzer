export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readMinutes: number;
  author: string;
  featured?: boolean;
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "technical-seo-audit-checklist",
    title: "The developer’s technical search audit checklist: 12 checks before launch",
    excerpt:
      "A battle-tested pre-launch list for modern apps — metadata, crawler access, canonical integrity, rendered HTML, and structured data.",
    category: "Technical search",
    date: "Oct 15, 2026",
    readMinutes: 8,
    author: "Analyzer team",
    featured: true,
  },
  {
    slug: "core-web-vitals-for-product-teams",
    title: "Core Web Vitals for product teams, without the jargon",
    excerpt:
      "What LCP, INP, and CLS mean for bounce and conversion — and which front-end changes usually move the score first.",
    category: "Performance",
    date: "Oct 28, 2026",
    readMinutes: 6,
    author: "Analyzer team",
  },
  {
    slug: "accessibility-fixes-that-ship",
    title: "Accessibility fixes that actually ship in a sprint",
    excerpt:
      "Contrast, labels, and keyboard access — high-impact WCAG issues you can close without a full redesign.",
    category: "Accessibility",
    date: "Nov 4, 2026",
    readMinutes: 5,
    author: "Analyzer team",
  },
  {
    slug: "title-meta-length-2026",
    title: "Title tags & meta descriptions: length limits that survive SERPs",
    excerpt:
      "Character and pixel bounds for titles and descriptions so snippets do not truncate and CTR stays predictable.",
    category: "Technical search",
    date: "Nov 10, 2026",
    readMinutes: 7,
    author: "Analyzer team",
  },
  {
    slug: "canonical-urls-duplicate-content",
    title: "Canonical URLs: how to prevent duplicate content in production",
    excerpt:
      "When to set rel=canonical, how query parameters interact, and what to verify after every deploy.",
    category: "Technical search",
    date: "Nov 12, 2026",
    readMinutes: 6,
    author: "Analyzer team",
  },
  {
    slug: "lcp-optimization-guide",
    title: "Largest Contentful Paint (LCP): find the element and fix it",
    excerpt:
      "Identify the LCP node in the live DOM, optimize images and fonts, and validate with a follow-up Analyzer scan.",
    category: "Performance",
    date: "Nov 14, 2026",
    readMinutes: 9,
    author: "Analyzer team",
  },
];

export function blogPostHref(slug: string) {
  return `/blog/${slug}`;
}

export function getFeaturedPost(): BlogPost {
  return BLOG_POSTS.find((p) => p.featured) ?? BLOG_POSTS[0];
}

export function getPublishedPosts(): BlogPost[] {
  const featured = getFeaturedPost();
  return BLOG_POSTS.filter((p) => p.slug !== featured.slug);
}