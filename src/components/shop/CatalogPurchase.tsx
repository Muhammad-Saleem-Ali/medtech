"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { formatMoney, getUnitPrice, type CartStatus } from "@/lib/shop/model";
import { useCart } from "./CartProvider";

export function CatalogPurchase({ slug, name }: { slug: string; name: string }) {
  const { pricing, busy, pendingChange, addProduct } = useCart();
  const adding = pendingChange?.type === "add" && pendingChange.slug === slug;
  const [status, setStatus] = useState<CartStatus | "idle" | "error">("idle");
  const price = getUnitPrice(pricing.prices, slug);
  if (!price) return null;
  if (!pricing.available) return <div className="catalog-purchase"><span className="catalog-price">{formatMoney(price)}</span></div>;

  return (
    <div className="catalog-purchase">
      <span className="catalog-price">{formatMoney(price)}{pricing.demo && <small>Demo price</small>}</span>
      <button type="button" className="button button--outline" disabled={busy} aria-busy={adding}
        aria-label={adding ? `Adding ${name} to cart` : `Add ${name} to cart`} onClick={async () => setStatus(await addProduct(slug))}>
        {adding ? <><Spinner size={15} /> Adding…</> : <>
          {status === "saved" ? <Check size={15} aria-hidden="true" /> : <ShoppingCart size={15} aria-hidden="true" />}
          {{ saved: "Added", maximum: "Maximum reached", full: "Cart full", unavailable: "Unavailable", error: "Try Again", idle: "Add to Cart" }[status]}
        </>}
      </button>
      <span className="sr-only" role="status">
        {{ saved: `${name} added to cart.`, maximum: "Maximum quantity reached.", full: "Your cart is full.",
          unavailable: "This item is unavailable.", error: "Your cart could not be updated. Please try again.", idle: "" }[status]}
      </span>
    </div>
  );
}
