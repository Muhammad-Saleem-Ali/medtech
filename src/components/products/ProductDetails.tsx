import Link from "next/link";
import { CircleCheck, MessageSquareText } from "lucide-react";
import { categoryHref } from "@/data/categories";
import type { CatalogProduct } from "@/data/products";
import { ButtonLink } from "@/components/ui/Button";
import { ProductGallery } from "./ProductGallery";
import { PurchaseButton } from "@/components/shop/PurchaseButton";
import { PriceDisplay } from "@/components/shop/PriceDisplay";
import { VariantPurchase } from "@/components/shop/VariantPurchase";
import { ProductInformation } from "./ProductInformation";

export function ProductDetails({ product, signedIn, accountsAvailable }: {
  product: CatalogProduct;
  signedIn: boolean;
  accountsAvailable: boolean;
}) {
  const loginHref = `/login?next=${encodeURIComponent(`/products/${product.slug}`)}`;
  return (
    <>
      <div className="details-layout">
        <ProductGallery key={product.slug} product={product} />
        <div className="detail-copy">
          <Link className="product-category detail-category" href={categoryHref(product.category)}>{product.categoryName}</Link>
          <h1>{product.name}</h1>
          <div className="detail-meta">
            {product.sku && <span>SKU {product.sku}</span>}
            {product.surgicalSet && <span className="detail-meta-badge">Product set</span>}
            {product.promotional && <span className="detail-meta-badge">Promotion</span>}
          </div>
          {product.summary && <p className="detail-lead">{product.summary}</p>}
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
      <ProductInformation key={product.slug} product={product} />
    </>
  );
}
