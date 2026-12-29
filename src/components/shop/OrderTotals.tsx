import { formatMoney, standardShippingCents, type Totals } from "@/lib/shop/model";

export function OrderTotals({ totals, promoCode }: { totals: Totals; promoCode?: string | null }) {
  return (
    <dl className="order-totals">
      <div><dt>Subtotal</dt><dd>{formatMoney(totals.subtotalCents)}</dd></div>
      {totals.discountCents > 0 && <div><dt>First-order discount{promoCode ? ` (${promoCode})` : ""}</dt><dd>−{formatMoney(totals.discountCents)}</dd></div>}
      <div><dt>{totals.shippingCents === standardShippingCents ? "Standard shipping" : "Shipping"}</dt><dd>{formatMoney(totals.shippingCents)}</dd></div>
      {totals.taxCents > 0 && <div><dt>Tax</dt><dd>{formatMoney(totals.taxCents)}</dd></div>}
      <div className="order-total"><dt>Total <small>USD</small></dt><dd>{formatMoney(totals.totalCents)}</dd></div>
    </dl>
  );
}
