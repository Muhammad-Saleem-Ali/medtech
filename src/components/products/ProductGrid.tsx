import type { CatalogProduct } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products }: { products: CatalogProduct[] }) {
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>;
}
