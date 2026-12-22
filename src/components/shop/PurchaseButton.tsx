"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { formatMoney, getUnitPrice } from "@/lib/shop/model";
import { useCart } from "./CartProvider";

export function PurchaseButton({ slug }: { slug: string }) {
  const { pricing, busy, pendingChange, addProduct } = useCart();
  const adding = pendingChange?.type === "add" && pendingChange.slug === slug;
  const [status, setStatus] = useState("");
  const price = getUnitPrice(pricing.prices, slug);
  if (!price) return null;
  if (!pricing.available) return <p className="product-price">{formatMoney(price)}</p>;

  return (
    <div className="purchase-block">
      <div className="purchase-line">
        <span className="product-price">{formatMoney(price)}{pricing.demo && <small>Demo price</small>}</span>
        <button type="button" className="button button--primary" disabled={busy} aria-busy={adding} onClick={async () => {
          const result = await addProduct(slug);
          setStatus({
            saved: "Added to your cart.", maximum: "Your cart already has the maximum quantity for this item.",
            full: "Your cart is full.", unavailable: "This item is unavailable.", error: "Your cart could not be updated. Please try again.",
          }[result]);
        }}>{adding ? <Spinner size={18} /> : <ShoppingCart size={18} aria-hidden="true" />}{adding ? "Adding…" : "Add to Cart"}</button>
      </div>
      <div className="purchase-status">
        <span role="status">{status}</span>
        {status && <Link href="/cart" className="text-link">View Cart</Link>}
      </div>
    </div>
  );
}
