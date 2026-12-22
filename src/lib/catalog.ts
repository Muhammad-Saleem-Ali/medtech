import { cache } from "react";
import { connection } from "next/server";
import { categories, type CatalogCategory } from "@/data/categories";
import { products, type CatalogProduct } from "@/data/products";
import { getDatabase } from "./db";

type Catalog = { categories: CatalogCategory[]; products: CatalogProduct[] };

export const getCatalog = cache(async (): Promise<Catalog> => {
  await connection();
  if (!process.env.DATABASE_URL) {
    return {
      categories: categories.map(({ id, name, description }) => ({ id, name, description })),
      products: products.map((product, index) => ({
        ...product,
        categoryName: categories.find(({ id }) => id === product.category)?.name ?? "",
        featured: index < 4,
        unitCents: null,
      })),
    };
  }

  const db = getDatabase();
  const [sections, items] = await Promise.all([
    db.category.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true, name: true, description: true } }),
    db.product.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { slug: "asc" }], include: { category: { select: { name: true } } } }),
  ]);

  return {
    categories: sections,
    products: items.map(({ slug, name, categoryId, category, summary, description, features, specifications, supplierPath, featured, unitCents }) => ({
      slug, name, category: categoryId, categoryName: category.name, summary, description, features,
      specifications: specifications as CatalogProduct["specifications"],
      supplierPath: supplierPath ?? undefined, featured, unitCents,
    })),
  };
});
