"use client";

import type { CatalogVariant } from "@/data/products";
import { PriceDisplay } from "./PriceDisplay";
import { PurchaseButton } from "./PurchaseButton";
import { useCart } from "./CartProvider";
import { formatMoney, getUnitPrice } from "@/lib/shop/model";

export function VariantPurchase({ variants, selectedSlug, onSelect, signedIn, accountsAvailable, loginHref }: {
  variants: CatalogVariant[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
  signedIn: boolean;
  accountsAvailable: boolean;
  loginHref: string;
}) {
  const { pricing } = useCart();
  const selected = variants.find((variant) => variant.slug === selectedSlug);
  const prices = variants.map((variant) => getUnitPrice(pricing.prices, variant.slug)).filter((value) => value > 0);
  const minimum = prices.length ? Math.min(...prices) : null;
  const maximum = prices.length ? Math.max(...prices) : null;
  const selectedPrice = selected ? getUnitPrice(pricing.prices, selected.slug) : 0;

  return (
    <div className="detail-variant-purchase">
      <div className="variant-choice-heading">
        <span id="variant-choice-label">Select variation</span>
        {selected && <button className="text-link" type="button" onClick={() => onSelect("")}>Clear selection</button>}
      </div>
      <div className="variant-choices" role="group" aria-labelledby="variant-choice-label">
        {variants.map((variant) => <button key={variant.slug} type="button" className={`variant-choice${selectedSlug === variant.slug ? " variant-choice--selected" : ""}`}
          aria-pressed={selectedSlug === variant.slug} onClick={() => onSelect(variant.slug)}>{variant.name}</button>)}
      </div>
      {!selected && <>
        {minimum !== null && <p className="product-price variant-price-range">{formatMoney(minimum)}{maximum !== null && maximum !== minimum ? ` – ${formatMoney(maximum)}` : ""}</p>}
        <p className="variant-selection-note" role="status">Select a variation to see its price and buying options.</p>
      </>}
      {selected && selectedPrice > 0 && <>
        <PurchaseButton key={selected.slug} slug={selected.slug} name={selected.name} signedIn={signedIn} accountsAvailable={accountsAvailable} loginHref={loginHref} />
        <PriceDisplay unitCents={selectedPrice} regularCents={selected.regularCents} />
      </>}
      {selected && selectedPrice === 0 && <p className="variant-selection-note" role="status">Contact us for pricing on this variation.</p>}
    </div>
  );
}
