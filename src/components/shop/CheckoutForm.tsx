"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Landmark } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { placeOrder } from "@/app/checkout/actions";
import { ButtonLink } from "@/components/ui/Button";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { LoadingStatus, Spinner } from "@/components/ui/LoadingStatus";
import { TermsContent } from "@/components/legal/TermsContent";
import { accountTabHref, calculateTotals, firstOrderDiscountCents, firstOrderPromoCode, formatMoney, getUnitPrice, orderIdPattern, readAddress, usesShippingForBilling, type SavedAddresses, type ShopPricing } from "@/lib/shop/model";
import { CartRetry } from "./CartRetry";
import { AddressFields } from "./AddressFields";
import { useCart } from "./CartProvider";
import { OrderTotals } from "./OrderTotals";

const pendingKey = "vetora-checkout-request";

function restoreKey(signature: string) {
  const key = globalThis.crypto.randomUUID();
  try {
    const existing = JSON.parse(sessionStorage.getItem(pendingKey) ?? "{}");
    if (existing?.signature === signature && typeof existing.key === "string" && orderIdPattern.test(existing.key)) return existing.key as string;
    sessionStorage.setItem(pendingKey, JSON.stringify({ signature, key }));
  } catch {
    // The current form can still retry when browser storage is unavailable.
  }
  return key;
}

export function CheckoutForm({ user, pricing, addresses, firstOrderEligible }: {
  user: { id: string; name: string; email: string };
  pricing: ShopPricing;
  addresses: SavedAddresses;
  firstOrderEligible: boolean;
}) {
  const router = useRouter();
  const { lines, ready, busy: cartBusy, error: cartError, refreshCart } = useCart();
  const [sameAddress, setSameAddress] = useState(() => usesShippingForBilling(addresses));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const pending = useRef<{ signature: string; key: string } | null>(null);
  const termsDialog = useRef<HTMLDialogElement>(null);
  const complete = pricing.available && lines.every(({ slug }) => getUnitPrice(pricing.prices, slug) > 0);
  const subtotal = lines.reduce((sum, { slug, quantity }) => sum + getUnitPrice(pricing.prices, slug) * quantity, 0);
  const discount = appliedPromoCode ? firstOrderDiscountCents(subtotal) : 0;
  const totals = calculateTotals(subtotal, pricing.shippingCents, pricing.taxBasisPoints, discount);

  function applyPromoCode() {
    if (promoCode.trim().toUpperCase() !== firstOrderPromoCode) {
      setAppliedPromoCode(null);
      setPromoError("Enter a valid promo code.");
      return;
    }
    if (!firstOrderEligible) {
      setAppliedPromoCode(null);
      setPromoError("FIRST15 is available only on your first order.");
      return;
    }
    setAppliedPromoCode(firstOrderPromoCode);
    setPromoCode(firstOrderPromoCode);
    setPromoError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || cartBusy || !complete) return;
    setError("");
    if (promoCode.trim() && !appliedPromoCode) {
      setPromoError("Apply the promo code before placing your order.");
      event.currentTarget.querySelector<HTMLInputElement>("#checkout-promo-code")?.focus();
      return;
    }
    const data = new FormData(event.currentTarget);
    const shipping = readAddress(data, "shipping");
    const billing = sameAddress ? shipping : readAddress(data, "billing");
    if (!pricing.countries.includes(shipping.country)) {
      setError("Choose a supported country for your shipping address.");
      event.currentTarget.querySelector<HTMLButtonElement>("#shipping-country")?.focus();
      return;
    }
    if (!shipping.region.trim()) {
      setError("Choose a state or province for your shipping address.");
      event.currentTarget.querySelector<HTMLElement>("#shipping-region")?.focus();
      return;
    }
    if (!billing.country) {
      setError("Choose a country for your billing address.");
      event.currentTarget.querySelector<HTMLButtonElement>("#billing-country")?.focus();
      return;
    }
    if (!billing.region.trim()) {
      setError("Choose a state or province for your billing address.");
      event.currentTarget.querySelector<HTMLElement>("#billing-region")?.focus();
      return;
    }
    if (!termsAccepted) {
      setError("Agree to the Terms and Conditions before placing your order.");
      event.currentTarget.querySelector<HTMLInputElement>("#checkout-terms-agree")?.focus();
      return;
    }
    setBusy(true);
    try {
      const items = lines.map(({ slug, quantity }) => ({ slug, quantity }));
      const signature = JSON.stringify([user.id, [...items].sort((a, b) => a.slug.localeCompare(b.slug)), totals.totalCents, appliedPromoCode]);
      if (pending.current?.signature !== signature) pending.current = { signature, key: restoreKey(signature) };
      const result = await placeOrder({ key: pending.current.key, lines: items, billing, shipping, expectedTotalCents: totals.totalCents, promoCode: appliedPromoCode, termsAccepted });

      if ("signIn" in result) {
        setOpening("Opening sign in…");
        router.replace("/login?next=%2Fcheckout");
      } else if ("error" in result) {
        setError(result.error);
        void refreshCart();
      } else {
        setOpening("Opening your order…");
        void refreshCart();
        try {
          sessionStorage.removeItem(pendingKey);
        } catch {
          // The order has already been saved.
        }
        router.replace(`/orders/${result.orderId}`);
      }
    } catch {
      setError("We couldn’t confirm the order. Try again, or check your order history.");
    } finally {
      setBusy(false);
    }
  }

  if (!ready || opening) return <LoadingStatus>{opening || "Loading your cart…"}</LoadingStatus>;
  if (!lines.length && cartError) return <CartRetry />;

  if (!lines.length || !complete) return (
    <div className="empty-state shop-empty">
      <h2>{lines.length ? "Review your cart" : "Your cart is empty"}</h2>
      <p>{lines.length ? "One or more items are unavailable for online checkout." : "Add products to your cart to get started."}</p>
      <ButtonLink href={lines.length ? "/cart" : "/products"} arrow>{lines.length ? "Go to Cart" : "Explore Products"}</ButtonLink>
    </div>
  );

  return (
    <>
      <nav aria-label="Checkout progress" className="checkout-progress">
        <ol><li><Link href="/cart">Cart</Link></li><li aria-current="step">Checkout</li><li>{pricing.demo ? "Demo order" : "Bank transfer"}</li></ol>
      </nav>
      <form className="shop-grid" onSubmit={submit} aria-busy={busy}>
        <div className="checkout-fields">
          <div className="shop-panel checkout-contact">
            <h2>Contact information</h2>
            <p>{user.email}</p>
            <Link className="text-link checkout-address-link" href={accountTabHref("addresses")}>Manage saved addresses<LinkFeedback /></Link>
          </div>
          <AddressFields type="shipping" name={user.name} address={addresses.shipping} supportedCountries={pricing.countries} />
          <label className="same-address">
            <input type="checkbox" checked={sameAddress} onChange={(event) => setSameAddress(event.target.checked)} />
            Use the shipping address for billing
          </label>
          <AddressFields type="billing" name={user.name} address={addresses.billing} disabled={sameAddress} />
        </div>
        <div className="checkout-aside">
          <section className="shop-panel shop-summary">
            <h2>Order summary</h2>
            <ul className="checkout-lines">
              {lines.map(({ slug, name, quantity }) => (
                <li key={slug}><span>{name} <small>× {quantity}</small></span>
                  <strong>{formatMoney(getUnitPrice(pricing.prices, slug) * quantity)}</strong></li>
              ))}
            </ul>
            <div className="checkout-promo">
              <label htmlFor="checkout-promo-code">Promo code</label>
              <div className="checkout-promo-entry">
                <input id="checkout-promo-code" value={promoCode} maxLength={24} autoCapitalize="characters" autoComplete="off" placeholder="Enter code" onChange={(event) => {
                  setPromoCode(event.target.value);
                  setAppliedPromoCode(null);
                  setPromoError("");
                }} />
                <button type="button" onClick={applyPromoCode}>Apply</button>
              </div>
              {promoError && <p className="field-error" role="alert">{promoError}</p>}
              {appliedPromoCode && <p className="checkout-promo-success" role="status">FIRST15 applied — 15% off your first order.</p>}
            </div>
            <OrderTotals totals={totals} promoCode={appliedPromoCode} />
          </section>
          <section className="shop-panel checkout-payment">
            <div className="payment-heading"><Landmark size={23} aria-hidden="true" /><h2>{pricing.demo ? "Order confirmation" : "Direct bank transfer"}</h2></div>
            <p className="shop-note">{pricing.demo
              ? "This checkout is for testing. You can review the order process, but do not send a transfer for a demo order."
              : "Pay directly into our bank account after placing the order. The bank details and order reference will appear on your confirmation page. Use that reference when paying; we prepare the order after the funds clear."}</p>
            <div className="checkout-terms">
              <p>Your contact and address details are used to process your order and help with any follow-up.</p>
              <div className="checkout-terms-agreement">
                <input id="checkout-terms-agree" type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} aria-required="true" />
                <label htmlFor="checkout-terms-agree">I have read and agree to the</label>
                <button type="button" className="text-link" onClick={() => termsDialog.current?.showModal()}>Terms and Conditions</button>
                <span aria-hidden="true">*</span>
              </div>
            </div>
            {error && <p className="field-error checkout-error" role="alert">{error}</p>}
            <button type="submit" disabled={busy || cartBusy} aria-busy={busy} className="button button--primary">
              {busy ? "Placing Order…" : "Place Order"}{busy ? <Spinner /> : <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </section>
        </div>
      </form>
      <dialog ref={termsDialog} className="terms-dialog" aria-labelledby="checkout-terms-title" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
        <div className="terms-dialog-panel">
          <div className="terms-dialog-header">
            <h2 id="checkout-terms-title">Terms and Conditions</h2>
            <button type="button" className="text-link" onClick={() => termsDialog.current?.close()}>Close</button>
          </div>
          <TermsContent headingLevel="h3" />
          <Link href="/terms-and-conditions" className="text-link terms-full-link">Read the full page</Link>
        </div>
      </dialog>
    </>
  );
}
