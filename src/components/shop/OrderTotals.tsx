import { formatMoney, type Totals } from "@/lib/shop/model";

export function OrderTotals({ totals, estimated = false, promoCode }: { totals: Totals; estimated?: boolean; promoCode?: string | null }) {
  return (
    <dl className="order-totals">
      <div><dt>Subtotal</dt><dd>{formatMoney(totals.subtotalCents)}</dd></div>
      {totals.discountCents > 0 && <div><dt>First-order discount{promoCode ? ` (${promoCode})` : ""}</dt><dd>−{formatMoney(totals.discountCents)}</dd></div>}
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
