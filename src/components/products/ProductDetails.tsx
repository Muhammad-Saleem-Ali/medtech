import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CircleCheck, MessageSquareText } from "lucide-react";
import { categoryHref } from "@/data/categories";
import type { CatalogProduct } from "@/data/products";
import { ButtonLink } from "@/components/ui/Button";
import { ProductGallery } from "./ProductGallery";
import { PurchaseButton } from "@/components/shop/PurchaseButton";
import { PriceDisplay } from "@/components/shop/PriceDisplay";
import { VariantPurchase } from "@/components/shop/VariantPurchase";
import { ExpandableDescription } from "./ExpandableDescription";

export function ProductDetails({ product, signedIn, accountsAvailable }: {
  product: CatalogProduct;
  signedIn: boolean;
  accountsAvailable: boolean;
}) {
  const loginHref = `/login?next=${encodeURIComponent(`/products/${product.slug}`)}`;
  return (
    <>
      <div className="details-layout">
        <ProductGallery product={product} />
        <div className="detail-copy">
          <Link className="product-category detail-category" href={categoryHref(product.category)}>{product.categoryName}</Link>
          <h1>{product.name}</h1>
          <div className="detail-meta">
            {product.sku && <span>SKU {product.sku}</span>}
            {product.surgicalSet && <span className="detail-meta-badge">Product set</span>}
            {product.promotional && <span className="detail-meta-badge">Promotion</span>}
          </div>
          {product.summary && <p className="detail-lead">{product.summary}</p>}
          {product.description && product.description !== product.summary && <ExpandableDescription key={product.slug} description={product.description} />}
          {!!product.features.length && <div className="detail-feature-section">
            <h2>Key features</h2>
            <ul className="check-list">
              {product.features.map((feature) => <li key={feature}><CircleCheck size={19} aria-hidden="true" />{feature}</li>)}
            </ul>
          </div>}
          <div className="detail-actions">
            {product.hasVariants && <VariantPurchase key={product.slug} variants={product.variants} signedIn={signedIn} accountsAvailable={accountsAvailable} loginHref={loginHref} />}
            {!product.hasVariants && <PurchaseButton key={product.slug} slug={product.slug} name={product.name} signedIn={signedIn} accountsAvailable={accountsAvailable} loginHref={loginHref} />}
            {!product.hasVariants && product.unitCents && <PriceDisplay unitCents={product.unitCents} regularCents={product.regularCents} />}
            <ButtonLink href={`/contact?product=${product.slug}`} variant="outline" arrow><MessageSquareText size={18} aria-hidden="true" /> Ask about this product</ButtonLink>
          </div>
        </div>
      </div>
      {!!product.variants.length && (
        <section className="specification-panel">
          <h2>Available variants</h2>
          <div className="product-variants">
            {product.variants.map((variant) => (
              <article key={variant.slug} className="product-variant">
                {variant.images[0] && <Image src={variant.images[0]} alt="" width={90} height={80} unoptimized />}
                <div>
                  <h3>{variant.name}</h3>
                  <p className="shop-note">SKU {variant.sku}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {!!product.specifications.length && (
        <section className="specification-panel">
          <h2>Specifications</h2>
          <dl>{product.specifications.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}</dl>
        </section>
      )}
      {!!(product.videoLinks.length || product.documentLinks.length) && (
        <section className="specification-panel">
          <h2>Videos and documents</h2>
          <ul className="product-resources">
            {[
              ...product.videoLinks.map((url, i) => ({ url, label: `Product video ${i + 1}` })),
              ...product.documentLinks.map((url, i) => ({ url, label: `Product document ${i + 1}` })),
            ].map(({ url, label }) => <li key={label}>
              <a href={url} className="text-link" target="_blank" rel="noreferrer">{label} <ArrowUpRight size={16} aria-hidden="true" /></a>
            </li>)}
          </ul>
        </section>
      )}
    </>
  );
}
