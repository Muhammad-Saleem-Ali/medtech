"use client";

import { useId, useState } from "react";
import type { CatalogVariant } from "@/data/products";
import { PriceDisplay } from "./PriceDisplay";
import { PurchaseButton } from "./PurchaseButton";
import { useCart } from "./CartProvider";
import { getUnitPrice } from "@/lib/shop/model";

export function VariantPurchase({ variants, signedIn, accountsAvailable, loginHref }: {
  variants: CatalogVariant[];
  signedIn: boolean;
  accountsAvailable: boolean;
  loginHref: string;
}) {
  const selectId = useId();
  const [selectedSlug, setSelectedSlug] = useState("");
  const { pricing } = useCart();
  const purchasable = variants.filter((variant) => getUnitPrice(pricing.prices, variant.slug) > 0);
  const selected = purchasable.find((variant) => variant.slug === selectedSlug) ?? purchasable[0];

  if (!selected) return null;

  return (
    <div className="detail-variant-purchase">
      <label htmlFor={selectId}>Choose an option</label>
      <select id={selectId} value={selected.slug} onChange={(event) => setSelectedSlug(event.target.value)}>
        {purchasable.map((variant) => <option key={variant.slug} value={variant.slug}>{variant.name}</option>)}
      </select>
      <PurchaseButton key={selected.slug} slug={selected.slug} name={selected.name} signedIn={signedIn} accountsAvailable={accountsAvailable} loginHref={loginHref} />
      <PriceDisplay unitCents={getUnitPrice(pricing.prices, selected.slug)} regularCents={selected.regularCents} />
    </div>
  );
}
