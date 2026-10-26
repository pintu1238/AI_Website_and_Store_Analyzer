import { BlogArticle } from "@/components/marketing/BlogArticle";
import { BLOG_POSTS } from "@/data/blogPosts";

const post = BLOG_POSTS.find((p) => p.slug === "accessibility-fixes-that-ship")!;

export default function AccessibilityPost() {
  return (
    <BlogArticle
      title={post.title}
      category={post.category}
      date={post.date}
      readMinutes={post.readMinutes}
      author={post.author}
    >
      <p>
        Accessibility work does not have to mean a six-month redesign. Start with automated checks:
        missing alt text, low contrast on primary UI, and focus traps in modals.
      </p>
      <p>
        Ship alt text on marketing images and icons with meaning. Fix color pairs on navigation and
        buttons to meet contrast minimums. Ensure keyboard users can reach dialogs and close them
        without a mouse.
      </p>
      <p>
        Run Analyzer after each batch so accessibility scores move with search visibility and performance in the
        same dashboard history.
      </p>
    </BlogArticle>
  );
}