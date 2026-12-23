"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageIcon, ShoppingCart, Trash2 } from "lucide-react";
import { calculateTotals, formatMoney, getUnitPrice, maxQuantity } from "@/lib/shop/model";
import { ButtonLink } from "@/components/ui/Button";
import { LoadingStatus, Spinner } from "@/components/ui/LoadingStatus";
import { useCart } from "./CartProvider";
import { CartRetry } from "./CartRetry";
import { OrderTotals } from "./OrderTotals";

export function CartPageContent() {
  const { lines, pricing, ready, busy, pendingChange, error, setQuantity } = useCart();
  if (!ready) return <LoadingStatus>Loading your cart…</LoadingStatus>;
  if (!lines.length && error) return <CartRetry />;
  if (!lines.length) return (
    <div className="empty-state shop-empty">
      <ShoppingCart size={32} aria-hidden="true" />
      <h2>Your cart is empty</h2>
      <ButtonLink href="/products" arrow>Explore Products</ButtonLink>
    </div>
  );

  const subtotal = lines.reduce((sum, line) => sum + getUnitPrice(pricing.prices, line.slug) * line.quantity, 0);
  const complete = pricing.available && lines.every(({ slug }) => getUnitPrice(pricing.prices, slug) > 0);

  return (
    <div className="shop-grid">
      <section className="shop-panel cart-items" aria-label="Items in your cart">
        {error && <CartRetry />}
        {lines.map(({ slug, name, quantity, productSlug, image }) => {
          const price = getUnitPrice(pricing.prices, slug);
          const change = pendingChange?.type === "set" && pendingChange.slug === slug ? pendingChange : undefined;
          const removing = change?.quantity === 0;
          const updating = !!change && !removing;
          return (
            <article className="cart-line" key={slug}>
              <Link href={`/products/${productSlug ?? slug}`} className="cart-thumb" tabIndex={-1} aria-hidden="true">
                {image ? <Image src={image} alt="" width={72} height={72} unoptimized /> : <ImageIcon size={24} />}
              </Link>
              <div className="cart-line-copy">
                <h2><Link href={`/products/${productSlug ?? slug}`}>{name}</Link></h2>
                <p>{price ? `${formatMoney(price)} each` : "Unavailable for online purchase"}</p>
              </div>
              <label className="cart-quantity">
                <span className="sr-only">Quantity for {name}</span>
                <select disabled={busy} aria-busy={updating} value={updating ? change.quantity : quantity} onChange={(event) => setQuantity(slug, Number(event.target.value))}>
                  {Array.from({ length: maxQuantity }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}
                </select>
              </label>
              <span className="cart-line-total">{updating ? <Spinner /> : price ? formatMoney(price * quantity) : "—"}</span>
              <button type="button" className="icon-button cart-remove" disabled={busy} aria-busy={removing} onClick={() => setQuantity(slug, 0)}
                aria-label={removing ? `Removing ${name} from cart` : `Remove ${name} from cart`}>
                {removing ? <Spinner /> : <Trash2 size={17} aria-hidden="true" />}
              </button>
            </article>
          );
        })}
        <Link href="/products" className="text-link">Continue shopping</Link>
      </section>
      <aside className="shop-panel shop-summary">
        <h2>Order summary</h2>
        {pricing.demo && <p className="shop-demo">Demo pricing</p>}
        <OrderTotals totals={calculateTotals(subtotal, 0, 0)} estimated />
        {complete ? <ButtonLink href="/checkout" arrow>Go to Checkout</ButtonLink> : <>
          <p className="shop-note">Online checkout is currently unavailable. Send us your order details and we’ll help you place it.</p>
          <ButtonLink href="/contact" variant="outline" arrow>Contact us to order</ButtonLink>
        </>}
      </aside>
    </div>
  );
}
