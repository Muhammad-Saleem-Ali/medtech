"use client";

import { useActionState } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";
import { orderStatuses, type OrderStatus } from "@/lib/shop/order-status";
import { changeOrderStatus } from "../actions";

export function OrderStatusForm({ id, status }: { id: string; status: OrderStatus }) {
  const [result, action, pending] = useActionState(changeOrderStatus, { error: "", saved: false });

  return <form className="admin-order-status-form" action={action}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="previousStatus" value={status} />
    <label className="sr-only" htmlFor={`order-status-${id}`}>Order status</label>
    <select id={`order-status-${id}`} name="status" defaultValue={status} disabled={pending}>
      {orderStatuses.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    <button className="button button--outline" type="submit" disabled={pending}>
      {pending ? <><Spinner /> Saving…</> : "Update"}
    </button>
    {result.error && <p className="field-error" role="alert">{result.error}</p>}
    {result.saved && <p className="shop-note" role="status">Status updated.</p>}
  </form>;
}
