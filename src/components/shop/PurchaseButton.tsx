"use client";

import Link from "next/link";
import { LogIn, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { Spinner } from "@/components/ui/LoadingStatus";
import { formatMoney, getUnitPrice } from "@/lib/shop/model";
import { useCart } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";

export function PurchaseButton({ slug, name, signedIn, accountsAvailable, loginHref }: {
  slug: string;
  name: string;
  signedIn: boolean;
  accountsAvailable: boolean;
  loginHref: string;
}) {
  const { pricing, busy, pendingChange, addProduct } = useCart();
  const adding = pendingChange?.type === "add" && pendingChange.slug === slug;
  const [status, setStatus] = useState("");
  const [quantity, setQuantity] = useState(1);
  const price = getUnitPrice(pricing.prices, slug);
  if (!price) return null;
  if (!signedIn) return (
    <div className="purchase-block">
      <div className="purchase-line">
        <span className="product-price">{formatMoney(price)}</span>
        {accountsAvailable ? (
          <Link href={loginHref} className="button button--primary"><LinkFeedback><LogIn size={18} aria-hidden="true" /></LinkFeedback>Sign in to buy</Link>
        ) : (
          <button type="button" className="button button--primary" disabled><LogIn size={18} aria-hidden="true" />Sign in to buy</button>
        )}
      </div>
      {!accountsAvailable && <p className="shop-note">Sign-in is currently unavailable.</p>}
    </div>
  );

  return (
    <div className="purchase-block">
      <div className="purchase-line">
        <span className="product-price">{formatMoney(price)}{pricing.demo && <small>Demo price</small>}</span>
        <div className="purchase-controls">
          <QuantityStepper value={quantity} onChange={(next) => { setQuantity(next); setStatus(""); }} label={name} disabled={busy} />
          <button type="button" className="button button--primary" disabled={busy} aria-busy={adding} onClick={async () => {
            const result = await addProduct(slug, quantity);
            setStatus({
              saved: `${quantity} added to your cart.`, maximum: "Your cart already has the maximum quantity for this item.",
              full: "Your cart is full.", unavailable: "This item is unavailable.", error: "Your cart could not be updated. Please try again.",
            }[result]);
          }}>{adding ? <Spinner size={18} /> : <ShoppingCart size={18} aria-hidden="true" />}{adding ? "Adding…" : "Add to Cart"}</button>
        </div>
      </div>
      <div className="purchase-status">
        <span role="status">{status}</span>
        {status && <Link href="/cart" className="text-link">View Cart</Link>}
      </div>
      {!pricing.available && <p className="shop-note">Online checkout is currently unavailable. Contact us to order.</p>}
    </div>
  );
}
