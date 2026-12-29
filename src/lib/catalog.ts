import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import type { CatalogCategory } from "@/data/categories";
import { productImageUrl, starterProductImageUrl, type CatalogProduct, type CatalogVariant } from "@/data/products";
import { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "./db";
import { retryDatabaseRead } from "./db-read-retry";

type Catalog = { categories: CatalogCategory[]; products: CatalogProduct[]; saleProducts: CatalogVariant[] };
const productOrder = [{ position: "asc" }, { slug: "asc" }] as const;
const images = { select: { id: true, url: true }, orderBy: [{ position: "asc" }, { id: "asc" }] } as const;
function catalogImages(slug: string, photos: { id: string; url: string | null }[]) {
  if (photos.length) return photos.map(({ id, url }) => url ?? productImageUrl(id));
  const starterImage = starterProductImageUrl(slug);
  return starterImage ? [starterImage] : [];
}
export const publishedProduct = {
  managed: true, active: true,
  OR: [{ parentSlug: null }, { parent: { managed: true, active: true, hasVariants: true } }],
} satisfies Prisma.ProductWhereInput;
export const purchasableProduct = { ...publishedProduct, hasVariants: false } satisfies Prisma.ProductWhereInput;

export async function getProductImageFingerprints(product: CatalogProduct) {
  const sources = [...product.images, ...product.variants.flatMap((variant) => variant.images)];
  const ids = [...new Set(sources.flatMap((source) => {
    const match = /^\/api\/product-images\/([0-9a-f-]{36})$/.exec(source);
    return match ? [match[1]] : [];
  }))];
  if (ids.length < 2) return {} as Record<string, string>;

  const photos = await getDatabase().$queryRaw<{ id: string; hash: string }[]>`
    SELECT "id", md5("content") AS "hash"
    FROM "ProductImage"
    WHERE "id" IN (${Prisma.join(ids)}) AND "content" IS NOT NULL
  `;
  return Object.fromEntries(photos.map(({ id, hash }) => [productImageUrl(id), hash]));
}

const getCachedCatalog = unstable_cache(() => retryDatabaseRead(async (): Promise<Catalog> => {
  const db = getDatabase();
  const [sections, items] = await Promise.all([
    db.category.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { id: "asc" }],
      select: { id: true, name: true, description: true, metaTitle: true, metaDescription: true, metaKeywords: true,
        imagePath: true, imageMimeType: true, updatedAt: true } }),
    db.product.findMany({
      where: { managed: true, active: true, parentSlug: null },
      orderBy: [...productOrder],
      select: {
        slug: true, name: true, sku: true, categoryId: true, summary: true, description: true,
        metaTitle: true, metaDescription: true, metaKeywords: true, features: true, specifications: true,
        featured: true, hotSelling: true, surgicalSet: true, promotional: true, hasVariants: true,
        videoLinks: true, documentLinks: true, unitCents: true, regularCents: true,
        category: { select: { name: true } },
        images: { ...images, orderBy: [...images.orderBy] },
        variants: {
          where: { managed: true, active: true },
          orderBy: [...productOrder],
          select: { slug: true, name: true, sku: true, summary: true, description: true,
            unitCents: true, regularCents: true, images: { ...images, orderBy: [...images.orderBy] } },
        },
      },
    }),
  ]);
  const products = items.map(({ categoryId, category, images: photos, variants, specifications, ...details }) => ({
    slug: details.slug, name: details.name, sku: details.sku, category: categoryId, categoryName: category.name,
    summary: details.summary, description: details.description, features: details.features, featured: details.featured,
    hotSelling: details.hotSelling,
    metaTitle: details.metaTitle, metaDescription: details.metaDescription, metaKeywords: details.metaKeywords,
    surgicalSet: details.surgicalSet, promotional: details.promotional, hasVariants: details.hasVariants,
    videoLinks: details.videoLinks, documentLinks: details.documentLinks, unitCents: details.unitCents, regularCents: details.regularCents,
    specifications: specifications as CatalogProduct["specifications"],
    images: catalogImages(details.slug, photos),
    variants: variants.map(({ images: variantPhotos, ...variant }) => ({
      ...variant, images: variantPhotos.map(({ id, url }) => url ?? productImageUrl(id)),
    })),
  }));
  return {
    categories: sections.map(({ id, name, description, metaTitle, metaDescription, metaKeywords, imagePath, imageMimeType, updatedAt }) => ({
      id, name, description, metaTitle, metaDescription, metaKeywords,
      image: imageMimeType ? `/api/category-images/${encodeURIComponent(id)}?v=${updatedAt?.getTime() ?? 0}` : imagePath,
    })),
    products,
    saleProducts: products.flatMap((product) => product.hasVariants ? product.variants : [product]),
  };
}), ["catalog-v1"], { tags: ["catalog"], revalidate: 300 });

export const getCatalog = cache(async (): Promise<Catalog> => {
  await connection();
  if (!process.env.DATABASE_URL) return { categories: [], products: [], saleProducts: [] };
  return getCachedCatalog();
});
