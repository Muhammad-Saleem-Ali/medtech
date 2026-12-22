import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { productImage, type CatalogProduct } from "@/data/products";
import { CatalogPurchase } from "@/components/shop/CatalogPurchase";
import { LinkFeedback } from "@/components/ui/LinkFeedback";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-card-link" aria-label={`View details for ${product.name}`}>
        <div className="product-image">
          <Image src={productImage(product)} alt="" fill sizes="(max-width: 580px) 90vw, (max-width: 1050px) 45vw, 25vw" />
        </div>
        <div className="product-card-body">
          <p className="product-category">{product.categoryName}</p>
          <h3>{product.name}</h3>
          <p className="product-summary">{product.summary}</p>
          <span className="product-detail-link">View Details <LinkFeedback><ArrowUpRight size={16} aria-hidden="true" /></LinkFeedback></span>
        </div>
      </Link>
      <CatalogPurchase slug={product.slug} name={product.name} />
    </article>
  );
}
