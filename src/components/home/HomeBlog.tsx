import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BlogCard } from "@/components/blog/BlogCard";
import type { BlogSummary } from "@/lib/blog";

export function HomeBlog({ posts }: { posts: BlogSummary[] }) {
  if (!posts.length) return null;
  return <section className="home-blog section" aria-labelledby="home-blog-title">
    <div className="shell">
      <div className="blog-section-head">
        <div><p className="eyebrow">From the Vetora journal</p><h2 id="home-blog-title">Ideas for the everyday practice</h2>
          <p>Useful perspectives on choosing and organizing the supplies your team uses every day.</p></div>
        <Link href="/blog" className="button button--outline">View all articles <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="blog-grid">{posts.slice(0, 3).map((post) => <BlogCard key={post.slug} post={post} />)}</div>
    </div>
  </section>;
}
