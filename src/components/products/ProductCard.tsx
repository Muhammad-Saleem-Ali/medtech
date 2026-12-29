import Link from "next/link";
import type { CatalogProduct } from "@/data/products";
import { CatalogImage } from "@/components/ui/CatalogImage";
import { ProductCardActions } from "./ProductCardActions";

export function ProductCard({ product, showCategoryAndSummary = true }: { product: CatalogProduct; showCategoryAndSummary?: boolean }) {
  const href = `/products/${product.slug}`;
  const variantPrices = product.variants.flatMap((variant) => variant.unitCents && variant.unitCents > 0 ? [variant.unitCents] : []);
  const variantPrice = variantPrices.length ? Math.min(...variantPrices) : null;
  const variantMaxPrice = variantPrices.length ? Math.max(...variantPrices) : null;

  return (
    <article className="product-card featured-product-card">
      <Link href={href} className="featured-product-photo" aria-label={`View ${product.name}`}>
        <CatalogImage src={product.images[0]} alt={product.name} fill sizes="(max-width: 540px) 85vw, (max-width: 900px) 46vw, 25vw" />
      </Link>
      <div className="featured-product-info">
        {showCategoryAndSummary && <span className="featured-product-category">{product.categoryName}</span>}
        <Link href={href} className="featured-product-name">{product.name}</Link>
        {showCategoryAndSummary && product.summary && <p className="featured-product-summary">{product.summary}</p>}
        {product.sku && <p className="featured-product-sku">SKU {product.sku}</p>}
        <ProductCardActions slug={product.slug} unitCents={product.unitCents} variantPrice={variantPrice} variantMaxPrice={variantMaxPrice} hasVariants={product.hasVariants} />
      </div>
    </article>
  );
}
