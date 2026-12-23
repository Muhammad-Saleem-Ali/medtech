import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCatalog } from "@/lib/catalog";
import { visibleCatalogCategories } from "@/data/homeCategories";

export const metadata: Metadata = {
  title: "Product Catalog",
  description: "Browse wipes, gloves, gowns, vet mats, towels, and other supplies for veterinary care.",
};

export default async function ProductsPage() {
  const { products, categories } = await getCatalog();
  const filterCategories = visibleCatalogCategories(categories);
  return (
    <>
      <PageIntro name="Products" title="Product catalog" description="Find practical supplies for daily veterinary care, treatment, and clinic operations." />
      <section className="section catalog-section shell" aria-label="Product catalog">
        <Suspense fallback={<ProductGrid products={products} />}>
          <ProductCatalog products={products} categories={filterCategories} />
        </Suspense>
      </section>
    </>
  );
}
