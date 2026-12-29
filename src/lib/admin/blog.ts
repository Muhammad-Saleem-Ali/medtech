import { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/lib/db";
import { productSlugPattern } from "@/lib/shop/model";
import { cloudinaryImageUrl } from "./cloudinary-url";
import { adminListPageSize } from "@/lib/pagination";

class BlogInputError extends Error {}

export async function getAdminBlogPosts(search = "", page = 1) {
  const where = search ? { OR: [
      { title: { contains: search, mode: "insensitive" as const } },
      { slug: { contains: search, mode: "insensitive" as const } },
    ] } : {};
  const db = getDatabase();
  const [posts, total] = await Promise.all([db.blogPost.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { slug: "desc" }],
    skip: (page - 1) * adminListPageSize,
    take: adminListPageSize,
    select: { slug: true, title: true, topic: true, author: true, published: true, publishedAt: true,
      coverImagePath: true, coverImageMimeType: true, updatedAt: true },
  }), db.blogPost.count({ where })]);
  return { posts, total };
}

export async function getAdminBlogPost(slug: string) {
  return getDatabase().blogPost.findUnique({
    where: { slug },
    select: { slug: true, title: true, excerpt: true, body: true, topic: true, author: true,
      metaTitle: true, metaDescription: true, published: true, coverImagePath: true,
      coverImageFileName: true, coverImageMimeType: true, updatedAt: true },
  });
}

function requiredText(data: FormData, key: string, max: number, label: string) {
  const value = data.get(key);
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new BlogInputError(`Enter ${label} (up to ${max} characters).`);
  }
  return value.trim();
}

function optionalText(data: FormData, key: string, max: number, label: string) {
  const value = data.get(key);
  if (typeof value !== "string") throw new BlogInputError(`Check ${label}.`);
  const text = value.trim();
  if (text.length > max) throw new BlogInputError(`Keep ${label} under ${max} characters.`);
  return text || null;
}

function cloudinaryCoverUrl(value: string) {
  const url = cloudinaryImageUrl(value);
  if (!url) throw new BlogInputError("Upload the cover image to Cloudinary before saving.");
  return url;
}

export async function writeBlogPost(data: FormData, editSlug: string | null) {
  try {
    const slug = editSlug ?? requiredText(data, "slug", 120, "a URL slug").toLowerCase();
    if (!productSlugPattern.test(slug)) throw new BlogInputError("Use only lowercase letters, numbers, and single hyphens in the URL slug.");
    const title = requiredText(data, "title", 180, "an article title");
    const excerpt = requiredText(data, "excerpt", 320, "a short summary");
    const body = requiredText(data, "body", 20_000, "article content");
    const topic = requiredText(data, "topic", 60, "a topic");
    const author = requiredText(data, "author", 100, "an author");
    const metaTitle = optionalText(data, "metaTitle", 120, "the SEO title");
    const metaDescription = optionalText(data, "metaDescription", 320, "the SEO description");
    const published = data.get("published") === "on";
    const coverUrl = optionalText(data, "coverImageUrl", 2048, "the cover image URL");
    const coverName = optionalText(data, "coverImageFileName", 200, "the cover image file name");
    const removeCover = data.get("removeCover") === "on";
    if (coverUrl && removeCover) throw new BlogInputError("Choose a new cover or remove the current one.");
    const imageFields = coverUrl ? {
      coverImagePath: cloudinaryCoverUrl(coverUrl), coverImageFileName: coverName ?? "Cloudinary cover image",
      coverImageMimeType: null, coverImageContent: null,
    } : removeCover ? {
      coverImagePath: null, coverImageFileName: null, coverImageMimeType: null, coverImageContent: null,
    } : {};
    const fields = { title, excerpt, body, topic, author, metaTitle, metaDescription, published, ...imageFields };
    const db = getDatabase();
    if (editSlug) {
      const current = await db.blogPost.findUnique({ where: { slug }, select: { updatedAt: true, publishedAt: true } });
      if (!current) throw new BlogInputError("This article no longer exists.");
      if (current.updatedAt.toISOString() !== data.get("revision")) {
        throw new BlogInputError("This article changed. Reload the editor before saving again.");
      }
      const saved = await db.blogPost.updateMany({ where: { slug, updatedAt: current.updatedAt },
        data: { ...fields, publishedAt: published && !current.publishedAt ? new Date() : current.publishedAt } });
      if (!saved.count) throw new BlogInputError("This article changed. Reload the editor before saving again.");
    } else {
      await db.blogPost.create({ data: { slug, ...fields, publishedAt: published ? new Date() : null } });
    }
    return { slug };
  } catch (error) {
    if (error instanceof BlogInputError) return { error: error.message };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { error: "That article URL slug is already in use." };
    console.error("Admin blog save failed", error instanceof Prisma.PrismaClientKnownRequestError ? error.code : "");
    return { error: "Couldn’t save the article. Try again." };
  }
}
