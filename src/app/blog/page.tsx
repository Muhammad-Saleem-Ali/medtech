import type { Metadata } from "next";
import { BlogCard } from "@/components/blog/BlogCard";
import { PageIntro } from "@/components/ui/PageIntro";
import { getPublishedBlogPosts } from "@/lib/blog";

export const metadata: Metadata = { title: "Journal", description: "Practical ideas and product guides for everyday veterinary practice supplies." };

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();
  return <>
    <PageIntro name="Journal" title="The Vetora journal" description="Product guides and practical ideas for the supplies behind everyday care." />
    <section className="section blog-listing"><div className="shell">
      <div className="blog-listing-head"><p className="eyebrow">Explore the journal</p><h2>Latest articles</h2></div>
      {posts.length ? <div className="blog-grid">{posts.map((post) => <BlogCard key={post.slug} post={post} />)}</div>
        : <p className="blog-empty">Articles are coming soon. Check back for new guides and ideas.</p>}
    </div></section>
  </>;
}
