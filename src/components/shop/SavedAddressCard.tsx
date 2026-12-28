"use client";

import { Truck } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { updateSavedAddress } from "@/app/account/actions";
import { Spinner } from "@/components/ui/LoadingStatus";
import { readAddress, type Address } from "@/lib/shop/model";
import { AddressFields } from "./AddressFields";
import { AddressDetails } from "./OrderAddress";

export function SavedAddressCard({ name, address, useForBilling }: { name: string; address?: Address; useForBilling: boolean }) {
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState<"save" | "remove" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const editButton = useRef<HTMLButtonElement>(null);

  function toggleEditing(next: boolean) {
    setError("");
    setMessage("");
    setEditing(next);
    requestAnimationFrame(() => {
      if (next) document.getElementById("shipping-name")?.focus();
      else editButton.current?.focus();
    });
  }

  async function change(value: Address | null, useForBilling: boolean) {
    if (pending) return;
    setError("");
    setMessage("");
    setPending(value ? "save" : "remove");
    try {
      const result = await updateSavedAddress(value, useForBilling);
      if ("error" in result) setError(result.error);
      else {
        setEditing(false);
        setMessage(result.address ? "Shipping address saved." : "Shipping address removed.");
        requestAnimationFrame(() => editButton.current?.focus());
      }
    } catch {
      setError("We couldn’t update your address. Please try again.");
    } finally {
      setPending(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const shipping = readAddress(data, "shipping");
    if (!shipping.country) {
      setError("Choose a country for your shipping address.");
      event.currentTarget.querySelector<HTMLButtonElement>("#shipping-country")?.focus();
      return;
    }
    if (!shipping.region.trim()) {
      setError("Choose a state or province for your shipping address.");
      event.currentTarget.querySelector<HTMLElement>("#shipping-region")?.focus();
      return;
    }
    void change(shipping, data.has("use-for-billing"));
  }

  return (
    <section className="saved-address-card" aria-labelledby="saved-shipping">
      <h3 id="saved-shipping"><Truck size={18} aria-hidden="true" />Shipping address</h3>
      {editing ? (
        <form onSubmit={submit} aria-busy={pending === "save"}>
          <AddressFields type="shipping" address={address} name={name} embedded />
          <label className="same-address saved-address-billing">
            <input type="checkbox" name="use-for-billing" defaultChecked={useForBilling} />
            Use this address for billing
          </label>
          <div className="account-card-actions">
            <button type="submit" className="button button--primary" disabled={!!pending}>
              {pending === "save" ? <><Spinner /> Saving…</> : "Save Address"}
            </button>
            <button type="button" className="button button--outline" disabled={!!pending} onClick={() => toggleEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          {address ? <AddressDetails address={address} /> : <p className="shop-note">Add a delivery address to use at checkout.</p>}
          {address && useForBilling && <p className="shop-note">Also used for billing.</p>}
          <div className="account-card-actions">
            <button ref={editButton} type="button" className="button button--outline" disabled={!!pending} onClick={() => toggleEditing(true)}>
              {address ? "Edit Address" : "Add Address"}
            </button>
            {address && <button type="button" className="text-link" disabled={!!pending} aria-busy={pending === "remove"} onClick={() => void change(null, false)}>
              {pending === "remove" ? <><Spinner size={14} /> Removing…</> : "Remove"}
            </button>}
          </div>
        </>
      )}
      {error && <p className="field-error saved-address-message" role="alert">{error}</p>}
      {message && <p className="shop-note saved-address-message" role="status">{message}</p>}
    </section>
  );
}
