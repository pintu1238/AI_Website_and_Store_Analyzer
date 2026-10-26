import { BlogArticle } from "@/components/marketing/BlogArticle";
import { BLOG_POSTS } from "@/data/blogPosts";

const post = BLOG_POSTS.find((p) => p.slug === "lcp-optimization-guide")!;

export default function LcpPost() {
  return (
    <BlogArticle
      title={post.title}
      category={post.category}
      date={post.date}
      readMinutes={post.readMinutes}
      author={post.author}
    >
      <p>
        LCP measures when the largest visible element finishes loading — usually a hero image, video
        poster, or large text block. Open DevTools or your Analyzer performance breakdown to see
        which node won the metric.
      </p>
      <p>
        Compress and size images to their displayed dimensions. Preload only the true LCP resource.
        Reduce server response time so the hero is not waiting on a slow HTML TTFB.
      </p>
      <p>
        Ship one change at a time and rescan. LCP should move within a few deployments when the
        bottleneck is front-end delivery rather than network geography.
      </p>
    </BlogArticle>
  );
}