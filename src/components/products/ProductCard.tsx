import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import type { CatalogProduct } from "@/data/products";
import { CatalogPurchase } from "@/components/shop/CatalogPurchase";
import { PriceDisplay } from "@/components/shop/PriceDisplay";
import { LinkFeedback } from "@/components/ui/LinkFeedback";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-card-link" aria-label={`View details for ${product.name}`}>
        <div className="product-image">
          {product.images[0] ? <Image src={product.images[0]} alt="" fill unoptimized /> : <ImageIcon aria-hidden="true" />}
        </div>
        <div className="product-card-body">
          <p className="product-category">{product.categoryName}</p>
          <h3>{product.name}</h3>
          {product.sku && <p className="shop-note">SKU {product.sku}</p>}
          <p className="product-summary">{product.summary}</p>
          <span className="product-detail-link">View Details <LinkFeedback><ArrowUpRight size={16} aria-hidden="true" /></LinkFeedback></span>
        </div>
      </Link>
      {!product.hasVariants && <CatalogPurchase slug={product.slug} name={product.name} />}
      {!product.hasVariants && product.unitCents && <PriceDisplay unitCents={product.unitCents} regularCents={product.regularCents} />}
    </article>
  );
}
