"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import type { CatalogCategory } from "@/data/categories";
import type { CatalogProduct } from "@/data/products";
import { NumberPagination } from "@/components/ui/NumberPagination";
import { catalogPageSize, pageCount, parsePage } from "@/lib/pagination";
import { ProductFilters } from "./ProductFilters";
import { ProductGrid } from "./ProductGrid";

export function ProductCatalog({ products, categories }: { products: CatalogProduct[]; categories: CatalogCategory[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const requestedCategory = params.get("category") ?? "";
  const category = categories.some(({ id }) => id === requestedCategory) || products.some((product) => product.category === requestedCategory)
    ? requestedCategory : "";
  const categoryName = categories.find(({ id }) => id === category)?.name;
  const query = (params.get("q") ?? "").slice(0, 100);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = products.filter((product) => {
    if (category && product.category !== category) return false;
    const searchable = [product.name, product.slug, product.sku, product.summary, product.description, product.categoryName,
      ...product.variants.flatMap(({ name, sku }) => [name, sku])].join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
  const pages = pageCount(results.length, catalogPageSize);
  const page = Math.min(parsePage(params.get("page") ?? undefined), pages);
  const visibleProducts = results.slice((page - 1) * catalogPageSize, page * catalogPageSize);

  function updateFilters(nextCategory: string, nextQuery: string, addHistory: boolean) {
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.delete("focus");
    nextParams.delete("page");
    if (nextCategory) nextParams.set("category", nextCategory);
    else nextParams.delete("category");
    if (nextQuery) nextParams.set("q", nextQuery);
    else nextParams.delete("q");
    const url = nextParams.size ? `?${nextParams}` : "/products";
    if (addHistory) router.push(url, { scroll: false });
    else window.history.replaceState(null, "", url);
  }

  return (
    <>
      <ProductFilters categories={categories} category={category} query={query} focusSearch={params.get("focus") === "search"}
        onCategory={(value) => updateFilters(value, query, true)} onQuery={(value) => updateFilters(category, value, false)} />
      <p className="result-count" id="catalog-products" role="status">{results.length} {results.length === 1 ? "product" : "products"}</p>
      {results.length ? <ProductGrid products={visibleProducts} /> : (
        <div className="empty-state">
          <SearchX size={33} aria-hidden="true" />
          <h3>{category && !query ? `${categoryName} products are coming soon` : "No products found"}</h3>
          <p>{category && !query ? "Browse the full catalog while this collection is being added." : "Try a different search term or clear your filters."}</p>
          <button className="button button--outline" type="button" onClick={() => updateFilters("", "", true)}>
            {category && !query ? "Browse all products" : "Clear filters"}
          </button>
        </div>
      )}
      <NumberPagination pathname="/products" page={page} pages={pages} label="Product pages" query={query} category={category} fragment="catalog-products" />
    </>
  );
}
