"use client";

import { Spinner } from "@/components/ui/LoadingStatus";
import { useCart } from "./CartProvider";

export function CartRetry() {
  const { error, refreshing, refreshCart } = useCart();
  return (
    <div className="cart-retry">
      <p className="field-error" role="alert">{error}</p>
      <button type="button" className="text-link" disabled={refreshing} aria-busy={refreshing} onClick={refreshCart}>
        {refreshing ? <><Spinner size={14} /> Retrying…</> : "Try Again"}
      </button>
    </div>
  );
}
