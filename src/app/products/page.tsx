import { Suspense } from "react";
import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProductCatalog } from "@/components/products/ProductCatalog";
import { LoadingStatus } from "@/components/ui/LoadingStatus";
import { getCatalog } from "@/lib/catalog";
import { visibleCatalogCategories } from "@/data/homeCategories";
import { site } from "@/lib/site";

type SearchParams = { category?: string | string[]; q?: string | string[] };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const params = await searchParams;
  const id = typeof params.category === "string" ? params.category : "";
  const { categories } = await getCatalog();
  const category = visibleCatalogCategories(categories).find((item) => item.id === id);
  if (category) {
    const title = category.metaTitle || `${category.name} | Veterinary Supplies`;
    const description = category.metaDescription || category.description;
    return {
      title: category.metaTitle ? { absolute: title } : title,
      description, keywords: category.metaKeywords,
      alternates: { canonical: `/products?category=${encodeURIComponent(category.id)}` },
      openGraph: { title, description, ...(site.url && category.image ? { images: [{ url: category.image, alt: category.name }] } : {}) },
    };
  }
  return {
    title: "Product Catalog",
    description: "Browse wipes, gloves, gowns, vet mats, towels, and other supplies for veterinary care.",
    alternates: { canonical: "/products" },
  };
}

export default async function ProductsPage() {
  const { products, categories } = await getCatalog();
  const filterCategories = visibleCatalogCategories(categories);
  return (
    <>
      <PageIntro name="Products" title="Product catalog" description="Find practical supplies for daily veterinary care, treatment, and clinic operations." />
      <section className="section catalog-section shell" aria-label="Product catalog">
        <Suspense fallback={<LoadingStatus>Loading products…</LoadingStatus>}>
          <ProductCatalog products={products} categories={filterCategories} />
        </Suspense>
      </section>
    </>
  );
}
