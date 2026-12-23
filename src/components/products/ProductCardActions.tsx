"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CatalogPurchase } from "@/components/shop/CatalogPurchase";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { useCart } from "@/components/shop/CartProvider";
import { formatMoney, getUnitPrice } from "@/lib/shop/model";

export function ProductCardActions({ slug, name, unitCents, variantPrice, hasVariants }: {
  slug: string;
  name: string;
  unitCents: number | null;
  variantPrice: number | null;
  hasVariants: boolean;
}) {
  const { pricing } = useCart();
  const price = unitCents ?? variantPrice;
  const canAdd = !hasVariants && pricing.available && Boolean(getUnitPrice(pricing.prices, slug));

  return (
    <div className="featured-product-bottom">
      {canAdd ? <CatalogPurchase slug={slug} name={name} /> : <>
        {price != null && <span className="featured-product-price">{hasVariants ? "From " : ""}{formatMoney(price)}</span>}
        <Link href={`/products/${slug}`} className="featured-product-action">View details <LinkFeedback><ArrowRight size={17} aria-hidden="true" /></LinkFeedback></Link>
      </>}
    </div>
  );
}
