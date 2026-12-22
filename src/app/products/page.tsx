import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Product Catalog",
  description: "Browse veterinary surgical instruments, dental tools, reusable gowns, drapes, pack wraps, procedure packs and sterilization trays.",
};

export default async function ProductsPage() {
  const { products, categories } = await getCatalog();
  return (
    <>
      <PageIntro name="Products" title="Product catalog" description="Find surgical instruments, procedure packs and operating room essentials for your veterinary practice." />
      <section className="section catalog-section shell" aria-label="Product catalog">
        <Suspense fallback={<ProductGrid products={products} />}>
          <ProductCatalog products={products} categories={categories} />
        </Suspense>
      </section>
    </>
  );
}
