import { BlogArticle } from "@/components/marketing/BlogArticle";
import { BLOG_POSTS } from "@/data/blogPosts";

const post = BLOG_POSTS.find((p) => p.slug === "core-web-vitals-for-product-teams")!;

export default function VitalsPost() {
  return (
    <BlogArticle
      title={post.title}
      category={post.category}
      date={post.date}
      readMinutes={post.readMinutes}
      author={post.author}
    >
      <p>
        LCP is how soon the main content appears. INP is how quickly the page responds to a tap. CLS
        is whether the layout jumps while someone is reading. Product teams feel these as bounce,
        rage-clicks, and “the site feels heavy.”
      </p>
      <p>
        The usual wins are image dimensions, fewer blocking scripts, and stable header and hero
        slots. Analyzer surfaces those as performance issues next to search visibility and accessibility so one
        sprint can cover more than speed alone.
      </p>
      <p>
        Treat field data and lab-style signals as hints, not vanity scores. Fix the top issue, rescan,
        and watch whether LCP and interaction metrics move together.
      </p>
    </BlogArticle>
  );
}