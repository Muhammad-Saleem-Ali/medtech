import { formatMoney, type Totals } from "@/lib/shop/model";

export function OrderTotals({ totals, estimated = false }: { totals: Totals; estimated?: boolean }) {
  return (
    <dl className="order-totals">
      <div><dt>Subtotal</dt><dd>{formatMoney(totals.subtotalCents)}</dd></div>
      {estimated ? <div><dt>Shipping and tax</dt><dd>Calculated at checkout</dd></div> : (
        <>
          <div><dt>Shipping</dt><dd>{formatMoney(totals.shippingCents)}</dd></div>
          <div><dt>Tax</dt><dd>{formatMoney(totals.taxCents)}</dd></div>
          <div className="order-total"><dt>Total <small>USD</small></dt><dd>{formatMoney(totals.totalCents)}</dd></div>
        </>
      )}
    </dl>
  );
}
