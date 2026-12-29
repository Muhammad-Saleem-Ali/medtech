import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { getDatabase } from "@/lib/db";
import { catalogPageSize } from "@/lib/pagination";

export type BlogSummary = {
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  author: string;
  publishedAt: Date | string | null;
  coverImage: string | null;
};

export function blogCoverImage(post: { slug: string; coverImagePath: string | null; coverImageMimeType: string | null; updatedAt: Date }) {
  return post.coverImagePath ?? (post.coverImageMimeType ? `/api/blog-images/${encodeURIComponent(post.slug)}?v=${post.updatedAt.getTime()}` : null);
}

function blogDate(date: Date | string | null) {
  if (!date) return null;
  const value = date instanceof Date ? date : new Date(date);
  return Number.isNaN(value.getTime()) ? null : value;
}

export function blogDateTime(date: Date | string | null) {
  return blogDate(date)?.toISOString();
}

export function formatBlogDate(date: Date | string | null) {
  const value = blogDate(date);
  return value ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(value) : "";
}

async function readBlogSummaries(take?: number, skip = 0, excludeSlug?: string): Promise<BlogSummary[]> {
  const posts = await getDatabase().blogPost.findMany({
    where: { published: true, ...(excludeSlug ? { slug: { not: excludeSlug } } : {}) },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { slug: "desc" }],
    ...(take === undefined ? {} : { take, skip }),
    select: { slug: true, title: true, excerpt: true, topic: true, author: true, publishedAt: true,
      coverImagePath: true, coverImageMimeType: true, updatedAt: true },
  });
  return posts.map((post) => ({ slug: post.slug, title: post.title, excerpt: post.excerpt,
    topic: post.topic, author: post.author, publishedAt: post.publishedAt, coverImage: blogCoverImage(post) }));
}

const getCachedLatestBlogPosts = unstable_cache((take: number, excludeSlug?: string) => readBlogSummaries(take, 0, excludeSlug),
  ["latest-blog-posts-v1"], { tags: ["blog"], revalidate: 300 });

const getCachedPublishedBlogPage = unstable_cache(async (page: number) => {
  const [posts, total] = await Promise.all([
    readBlogSummaries(catalogPageSize, (page - 1) * catalogPageSize),
    getDatabase().blogPost.count({ where: { published: true } }),
  ]);
  return { posts, total };
}, ["published-blog-page-v1"], { tags: ["blog"], revalidate: 300 });

const getCachedPublishedBlogSlugs = unstable_cache(async () => getDatabase().blogPost.findMany({
  where: { published: true }, select: { slug: true },
}), ["published-blog-slugs-v1"], { tags: ["blog"], revalidate: 300 });

export const getLatestBlogPosts = cache(async (take: number, excludeSlug?: string): Promise<BlogSummary[]> => {
  await connection();
  if (!process.env.DATABASE_URL) return [];
  return getCachedLatestBlogPosts(take, excludeSlug);
});

export const getPublishedBlogPage = cache(async (page: number) => {
  await connection();
  if (!process.env.DATABASE_URL) return { posts: [] as BlogSummary[], total: 0 };
  return getCachedPublishedBlogPage(page);
});

export const getPublishedBlogSlugs = cache(async () => {
  await connection();
  if (!process.env.DATABASE_URL) return [] as { slug: string }[];
  return getCachedPublishedBlogSlugs();
});

const getCachedPublishedBlogPost = unstable_cache(async (slug: string) => {
  const post = await getDatabase().blogPost.findFirst({
    where: { slug, published: true },
    select: { slug: true, title: true, excerpt: true, body: true, topic: true, author: true,
      publishedAt: true, metaTitle: true, metaDescription: true, coverImagePath: true,
      coverImageMimeType: true, updatedAt: true },
  });
  return post ? { ...post, coverImage: blogCoverImage(post) } : null;
}, ["published-blog-post-v1"], { tags: ["blog"], revalidate: 300 });

export const getPublishedBlogPost = cache(async (slug: string) => {
  await connection();
  if (!process.env.DATABASE_URL) return null;
  return getCachedPublishedBlogPost(slug);
});
