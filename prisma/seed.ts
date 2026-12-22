import { loadEnvConfig } from "@next/env";
import { categories } from "../src/data/categories";
import { products } from "../src/data/products";
import { getDatabase } from "../src/lib/db";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
const db = getDatabase(process.env.DIRECT_URL || process.env.DATABASE_URL);

async function seed() {
  await db.$transaction([
    db.category.createMany({
      data: categories.map(({ id, name, description }, position) => ({ id, name, description, position })),
      skipDuplicates: true,
    }),
    db.product.createMany({
      data: products.map(({ category, ...product }, position) => ({
        ...product, categoryId: category, position, featured: position < 4,
      })),
      skipDuplicates: true,
    }),
  ]);
}

seed()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Catalog seed failed.");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
