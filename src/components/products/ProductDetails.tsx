"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleCheck, MessageSquareText } from "lucide-react";
import { categoryHref } from "@/data/categories";
import type { CatalogProduct } from "@/data/products";
import { ButtonLink } from "@/components/ui/Button";
import { ProductGallery } from "./ProductGallery";
import { PurchaseButton } from "@/components/shop/PurchaseButton";
import { PriceDisplay } from "@/components/shop/PriceDisplay";
import { VariantPurchase } from "@/components/shop/VariantPurchase";
import { ProductInformation } from "./ProductInformation";

export function ProductDetails({ product, imageFingerprints, signedIn, accountsAvailable }: {
  product: CatalogProduct;
  imageFingerprints: Record<string, string>;
  signedIn: boolean;
  accountsAvailable: boolean;
}) {
  const loginHref = `/login?next=${encodeURIComponent(`/products/${product.slug}`)}`;
  const [selectedSlug, setSelectedSlug] = useState("");
  const selectedVariant = product.variants.find((variant) => variant.slug === selectedSlug);
  const display = selectedVariant ?? product;
  const galleryImages: string[] = [];
  const representativeImage = new Map<string, string>();
  for (const image of [...product.images, ...product.variants.flatMap((variant) => variant.images)]) {
    const identity = imageFingerprints[image] ?? image;
    if (representativeImage.has(identity)) continue;
    representativeImage.set(identity, image);
    galleryImages.push(image);
  }
  const selectedImage = selectedVariant?.images[0];
  const initialImage = selectedImage ? representativeImage.get(imageFingerprints[selectedImage] ?? selectedImage) : undefined;
  return (
    <>
      <div className="details-layout">
        <ProductGallery key={display.slug} images={galleryImages} initialImage={initialImage} name={display.name} />
        <div className="detail-copy">
          <Link className="product-category detail-category" href={categoryHref(product.category)}>{product.categoryName}</Link>
          <h1>{display.name}</h1>
          <div className="detail-meta">
            {display.sku && <span>SKU {display.sku}</span>}
            {product.surgicalSet && <span className="detail-meta-badge">Product set</span>}
            {product.promotional && <span className="detail-meta-badge detail-meta-badge--promotion">Promotion</span>}
          </div>
          {(selectedVariant?.summary || product.summary) && <p className="detail-lead">{selectedVariant?.summary || product.summary}</p>}
          {!!product.features.length && <div className="detail-feature-section">
            <h2>Key features</h2>
            <ul className="check-list">
              {product.features.map((feature) => <li key={feature}><CircleCheck size={19} aria-hidden="true" />{feature}</li>)}
            </ul>
          </div>}
          <div className="detail-actions">
            {product.hasVariants && <VariantPurchase variants={product.variants} selectedSlug={selectedSlug} onSelect={setSelectedSlug} signedIn={signedIn} accountsAvailable={accountsAvailable} loginHref={loginHref} />}
            {!product.hasVariants && <PurchaseButton key={product.slug} slug={product.slug} name={product.name} signedIn={signedIn} accountsAvailable={accountsAvailable} loginHref={loginHref} />}
            {!product.hasVariants && product.unitCents && <PriceDisplay unitCents={product.unitCents} regularCents={product.regularCents} />}
            <ButtonLink href={`/contact?product=${product.slug}`} variant="outline" arrow><MessageSquareText size={18} aria-hidden="true" /> Ask about this product</ButtonLink>
          </div>
        </div>
      </div>
      <ProductInformation key={product.slug} product={product} description={selectedVariant?.description || product.description} />
    </>
  );
}
