import { BlogArticle } from "@/components/marketing/BlogArticle";
import { BLOG_POSTS } from "@/data/blogPosts";

const post = BLOG_POSTS.find((p) => p.slug === "title-meta-length-2026")!;

export default function TitleMetaPost() {
  return (
    <BlogArticle
      title={post.title}
      category={post.category}
      date={post.date}
      readMinutes={post.readMinutes}
      author={post.author}
    >
      <p>
        Google still truncates by pixel width, not character count alone. Aim for roughly 50–60
        characters in titles and 150–160 in meta descriptions, then verify how the snippet renders on
        mobile SERPs.
      </p>
      <p>
        Every template should emit unique titles. List pages, product grids, and blog indexes are where
        duplicates usually appear. Analyzer flags missing or duplicate metadata on the public homepage
        — extend the same rules to inner templates before launch.
      </p>
    </BlogArticle>
  );
}