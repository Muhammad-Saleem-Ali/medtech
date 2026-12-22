"use client";

import { useState } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { authClient } from "@/lib/shop/auth-client";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setBusy(true);
    setFailed(false);
    try {
      const result = await authClient.signOut();
      if (result.error) setFailed(true);
      else window.location.replace("/login");
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" className="button button--outline" disabled={busy} aria-busy={busy} onClick={signOut}>
        {busy && <Spinner />}{busy ? "Signing out…" : "Sign Out"}
      </button>
      {failed && <p className="field-error" role="alert">Couldn’t sign out. Try again.</p>}
    </div>
  );
}
