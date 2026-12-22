import Link from "next/link";
import { ArrowUpRight, CircleCheck, MessageSquareText } from "lucide-react";
import { categoryHref } from "@/data/categories";
import { supplierHref, type CatalogProduct } from "@/data/products";
import { ButtonLink } from "@/components/ui/Button";
import { ProductGallery } from "./ProductGallery";
import { PurchaseButton } from "@/components/shop/PurchaseButton";

export function ProductDetails({ product }: { product: CatalogProduct }) {
  return (
    <>
      <div className="details-layout">
        <ProductGallery product={product} />
        <div className="detail-copy">
          <Link className="product-category detail-category" href={categoryHref(product.category)}>{product.categoryName}</Link>
          <h1>{product.name}</h1>
          <p className="detail-summary">{product.description}</p>
          <h2>Key features</h2>
          <ul className="check-list">
            {product.features.map((feature) => <li key={feature}><CircleCheck size={19} aria-hidden="true" />{feature}</li>)}
          </ul>
          <PurchaseButton key={product.slug} slug={product.slug} />
          <ButtonLink href={`/contact?product=${product.slug}`} variant="outline" arrow><MessageSquareText size={18} aria-hidden="true" /> Inquire About This Product</ButtonLink>
        </div>
      </div>
      <section className="specification-panel">
        <h2>Specifications</h2>
        <dl>{product.specifications.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}</dl>
        <a href={supplierHref(product)} className="text-link" target="_blank" rel="noreferrer">View supplier listing <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
      </section>
    </>
  );
}
