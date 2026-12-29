"use client";

import { useState } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { authClient } from "@/lib/shop/auth-client";
import { useCart } from "./CartProvider";

export function SignOutButton() {
  const { clearCart } = useCart();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"signout" | "cart" | null>(null);

  async function signOut() {
    const retryCart = failure === "cart";
    setBusy(true);
    setFailure(null);
    try {
      if (!retryCart) {
        const result = await authClient.signOut();
        if (result.error) {
          setFailure("signout");
          return;
        }
      }
      try { await clearCart(); }
      catch { setFailure("cart"); return; }
      window.location.replace("/login");
    } catch {
      setFailure("signout");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" className="button button--outline" disabled={busy} aria-busy={busy} onClick={signOut}>
        {busy && <Spinner />}{busy ? "Signing out…" : failure === "cart" ? "Clear cart and continue" : "Sign Out"}
      </button>
      {failure && <p className="field-error" role="alert">
        {failure === "cart" ? "Signed out, but the cart could not be cleared. Try again." : "Couldn’t sign out. Try again."}
      </p>}
    </div>
  );
}
