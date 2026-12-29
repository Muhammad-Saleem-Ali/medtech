import type { CatalogProduct } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, className = "", showCategoryAndSummary = true }: {
  products: CatalogProduct[];
  className?: string;
  showCategoryAndSummary?: boolean;
}) {
  return <div className={`product-grid ${className}`.trim()}>{products.map((product) =>
    <ProductCard key={product.slug} product={product} showCategoryAndSummary={showCategoryAndSummary} />)}</div>;
}
