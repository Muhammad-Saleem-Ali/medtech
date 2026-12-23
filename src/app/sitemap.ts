import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { links, site } from "@/lib/site";
import { visibleCatalogCategories } from "@/data/homeCategories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  if (!site.url) return [];
  const { products, categories } = await getCatalog();
  return [...links.map(({ href }) => href),
    ...visibleCatalogCategories(categories).map(({ id }) => `/products?category=${encodeURIComponent(id)}`),
    ...products.map(({ slug }) => `/products/${slug}`)]
    .map((path) => ({ url: new URL(path, site.url).href }));
}
