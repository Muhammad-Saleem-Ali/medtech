import type { CatalogProduct } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, className = "" }: { products: CatalogProduct[]; className?: string }) {
  return <div className={`product-grid ${className}`.trim()}>{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>;
}
