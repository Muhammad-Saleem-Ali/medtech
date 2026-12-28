import { cache } from "react";
import { connection } from "next/server";
import { getDatabase } from "@/lib/db";

export type BlogSummary = {
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  author: string;
  publishedAt: Date | null;
  coverImage: string | null;
};

export function blogCoverImage(post: { slug: string; coverImagePath: string | null; coverImageMimeType: string | null; updatedAt: Date }) {
  return post.coverImagePath ?? (post.coverImageMimeType ? `/api/blog-images/${encodeURIComponent(post.slug)}?v=${post.updatedAt.getTime()}` : null);
}

export function formatBlogDate(date: Date | null) {
  return date ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date) : "";
}

export const getPublishedBlogPosts = cache(async (): Promise<BlogSummary[]> => {
  await connection();
  if (!process.env.DATABASE_URL) return [];
  const posts = await getDatabase().blogPost.findMany({
    where: { published: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: { slug: true, title: true, excerpt: true, topic: true, author: true, publishedAt: true,
      coverImagePath: true, coverImageMimeType: true, updatedAt: true },
  });
  return posts.map((post) => ({ slug: post.slug, title: post.title, excerpt: post.excerpt,
    topic: post.topic, author: post.author, publishedAt: post.publishedAt, coverImage: blogCoverImage(post) }));
});

export const getPublishedBlogPost = cache(async (slug: string) => {
  await connection();
  if (!process.env.DATABASE_URL) return null;
  const post = await getDatabase().blogPost.findFirst({
    where: { slug, published: true },
    select: { slug: true, title: true, excerpt: true, body: true, topic: true, author: true,
      publishedAt: true, metaTitle: true, metaDescription: true, coverImagePath: true,
      coverImageMimeType: true, updatedAt: true },
  });
  return post ? { ...post, coverImage: blogCoverImage(post) } : null;
});
