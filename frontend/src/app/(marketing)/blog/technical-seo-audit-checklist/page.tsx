import { BlogArticle } from "@/components/marketing/BlogArticle";
import { BLOG_POSTS } from "@/data/blogPosts";

const post = BLOG_POSTS.find((p) => p.slug === "technical-seo-audit-checklist")!;

export default function TechnicalSeoPost() {
  return (
    <BlogArticle
      title={post.title}
      category={post.category}
      date={post.date}
      readMinutes={post.readMinutes}
      author={post.author}
    >
      <p>
        Shipping a modern web app without a crawlability pass is how indexation bugs sneak into
        production. Use this list before DNS cutover — then run the same URL through Analyzer so
        metadata, performance, and accessibility land in one report.
      </p>
      <p>
        Confirm production is not blocked by robots.txt or a sitewide noindex. Set one canonical per
        URL. Verify title, meta description, and heading outline on every key template. Check that
        rendered HTML contains the content search engines should index. Validate mobile loading, not
        only desktop lab profiles.
      </p>
      <p>
        Add structured data only where it matches visible content. After deploy, rescan with Analyzer
        and compare issue counts in history so regressions are obvious.
      </p>
    </BlogArticle>
  );
}