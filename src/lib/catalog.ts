import { cache } from "react";
import { connection } from "next/server";
import type { CatalogCategory } from "@/data/categories";
import { productImageUrl, starterProductImageUrl, type CatalogProduct, type CatalogVariant } from "@/data/products";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "./db";

type Catalog = { categories: CatalogCategory[]; products: CatalogProduct[]; saleProducts: CatalogVariant[] };
const productOrder = [{ position: "asc" }, { slug: "asc" }] as const;
const images = { select: { id: true }, orderBy: [{ position: "asc" }, { id: "asc" }] } as const;
function catalogImages(slug: string, photos: { id: string }[]) {
  if (photos.length) return photos.map(({ id }) => productImageUrl(id));
  const starterImage = starterProductImageUrl(slug);
  return starterImage ? [starterImage] : [];
}
export const publishedProduct = {
  managed: true, active: true,
  OR: [{ parentSlug: null }, { parent: { managed: true, active: true, hasVariants: true } }],
} satisfies Prisma.ProductWhereInput;
export const purchasableProduct = { ...publishedProduct, hasVariants: false } satisfies Prisma.ProductWhereInput;

export const getCatalog = cache(async (): Promise<Catalog> => {
  await connection();
  if (!process.env.DATABASE_URL) return { categories: [], products: [], saleProducts: [] };

  const db = getDatabase();
  const [sections, items] = await Promise.all([
    db.category.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { id: "asc" }],
      select: { id: true, name: true, description: true, metaTitle: true, metaDescription: true, metaKeywords: true,
        imagePath: true, imageMimeType: true, updatedAt: true } }),
    db.product.findMany({
      where: { managed: true, active: true, parentSlug: null },
      orderBy: [...productOrder],
      include: {
        category: { select: { name: true } },
        images: { ...images, orderBy: [...images.orderBy] },
        variants: {
          where: { managed: true, active: true },
          orderBy: [...productOrder],
          select: { slug: true, name: true, sku: true, unitCents: true, regularCents: true, images: { ...images, orderBy: [...images.orderBy] } },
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
      ...variant, images: variantPhotos.map(({ id }) => productImageUrl(id)),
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
});
