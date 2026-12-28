import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { BlogCard } from "@/components/blog/BlogCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatBlogDate, getPublishedBlogPost, getPublishedBlogPosts } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) return { title: "Article not found" };
  return { title: post.metaTitle ?? post.title, description: post.metaDescription ?? post.excerpt,
    openGraph: { title: post.metaTitle ?? post.title, description: post.metaDescription ?? post.excerpt, type: "article",
      ...(post.coverImage ? { images: [post.coverImage] } : {}) } };
}

function ArticleBody({ body }: { body: string }) {
  return <div className="blog-article-body">{body.split(/\n\s*\n/).map((block, index) => {
    const text = block.trim();
    if (!text) return null;
    if (text.startsWith("## ")) return <h2 key={index}>{text.slice(3)}</h2>;
    return <p key={index}>{text}</p>;
  })}</div>;
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) notFound();
  const related = (await getPublishedBlogPosts()).filter((item) => item.slug !== slug).slice(0, 2);
  return <>
    <article className="blog-article shell">
      <Breadcrumbs items={[{ name: "Journal", href: "/blog" }, { name: post.title }]} />
      <header className="blog-article-header"><span className="blog-topic">{post.topic}</span><h1>{post.title}</h1>
        <p>{post.excerpt}</p><div className="blog-article-meta"><span>By {post.author}</span><span aria-hidden="true">·</span>
          <time dateTime={post.publishedAt?.toISOString()}>{formatBlogDate(post.publishedAt)}</time></div></header>
      <div className="blog-article-cover">{post.coverImage ? <Image src={post.coverImage} alt="" fill priority sizes="(max-width: 1440px) 100vw, 1440px" unoptimized />
        : <BookOpen size={70} aria-hidden="true" />}</div>
      <div className="blog-article-layout"><ArticleBody body={post.body} />
        <aside className="blog-article-aside"><p className="eyebrow">Explore more</p><h2>Find supplies for your team</h2>
          <p>Browse everyday essentials and compare product details in the Vetora catalog.</p>
          <Link href="/products" className="button button--primary">Shop the catalog <ArrowRight size={17} aria-hidden="true" /></Link></aside></div>
      <Link href="/blog" className="blog-back"><ArrowLeft size={18} aria-hidden="true" /> Back to all articles</Link>
    </article>
    {related.length > 0 && <section className="section blog-related"><div className="shell"><div className="blog-section-head"><div>
      <p className="eyebrow">Keep reading</p><h2>More from the journal</h2></div><Link href="/blog" className="text-link">All articles <ArrowRight size={17} aria-hidden="true" /></Link></div>
      <div className="blog-grid">{related.map((item) => <BlogCard key={item.slug} post={item} />)}</div></div></section>}
  </>;
}
