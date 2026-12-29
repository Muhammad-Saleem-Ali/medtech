import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { blogDateTime, formatBlogDate, type BlogSummary } from "@/lib/blog";

export function BlogCard({ post }: { post: BlogSummary }) {
  return <article className="blog-card">
    <Link href={`/blog/${post.slug}`} className="blog-card-image" aria-label={`Read ${post.title}`}>
      {post.coverImage ? <Image src={post.coverImage} alt="" fill sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw" unoptimized />
        : <BookOpen size={54} aria-hidden="true" />}
    </Link>
    <div className="blog-card-content">
      <div className="blog-card-meta"><span>{post.topic}</span><time dateTime={blogDateTime(post.publishedAt)}>{formatBlogDate(post.publishedAt)}</time></div>
      <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
      <p>{post.excerpt}</p>
      <Link className="blog-card-link" href={`/blog/${post.slug}`}>Read article <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
  </article>;
}
