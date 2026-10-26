import { BlogArticle } from "@/components/marketing/BlogArticle";
import { BLOG_POSTS } from "@/data/blogPosts";

const post = BLOG_POSTS.find((p) => p.slug === "canonical-urls-duplicate-content")!;

export default function CanonicalPost() {
  return (
    <BlogArticle
      title={post.title}
      category={post.category}
      date={post.date}
      readMinutes={post.readMinutes}
      author={post.author}
    >
      <p>
        A canonical tag tells search engines which URL is the primary version when similar pages
        exist. Use it when tracking parameters, alternate paths, or print views create duplicates —
        not as a substitute for fixing broken internal links.
      </p>
      <p>
        Self-referencing canonicals on the main URL are fine. Cross-domain canonicals need agreement
        between properties. After changing routing in Next.js or your CDN, recheck that each template
        still outputs the HTTPS URL you expect.
      </p>
    </BlogArticle>
  );
}