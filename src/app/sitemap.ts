import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { getPublishedBlogPosts } from "@/lib/blog";
import { links, site } from "@/lib/site";
import { visibleCatalogCategories } from "@/data/homeCategories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  if (!site.url) return [];
  const [{ products, categories }, posts] = await Promise.all([getCatalog(), getPublishedBlogPosts()]);
  return [...links.map(({ href }) => href), "/shipping-enquiries", "/returns-enquiries", "/terms-and-conditions",
    ...visibleCatalogCategories(categories).map(({ id }) => `/products?category=${encodeURIComponent(id)}`),
    ...products.map(({ slug }) => `/products/${slug}`),
    ...posts.map(({ slug }) => `/blog/${slug}`)]
    .map((path) => ({ url: new URL(path, site.url).href }));
}
