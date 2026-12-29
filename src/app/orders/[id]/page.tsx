import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Landmark } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { OrderAddress } from "@/components/shop/OrderAddress";
import { OrderTotals } from "@/components/shop/OrderTotals";
import { getBankDetails } from "@/lib/shop/config";
import { formatMoney, orderIdPattern, orderReference, privateMetadata } from "@/lib/shop/model";
import { getOrder } from "@/lib/shop/orders";
import { orderStatusLabel, orderStatusMessage } from "@/lib/shop/order-status";
import { requireShopSession } from "@/lib/shop/session";

export const metadata: Metadata = { title: "Order Confirmation", ...privateMetadata };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!orderIdPattern.test(id)) notFound();
  const { user } = await requireShopSession(`/orders/${id}`);
  const order = await getOrder(id, user.id);
  if (!order) notFound();

  const reference = orderReference(order.id);
  const details = getBankDetails();
  const bank = !details.placeholder ? details : undefined;
  const bankRows = bank && order.status !== "CANCELLED" ? [
    ["Account holder", bank.holder],
    ["Bank", bank.name],
    ["Account number", bank.account],
    ["IBAN", bank.iban],
    ["SWIFT / BIC", bank.swift],
    ["Routing number", bank.routing],
    ["Branch", bank.branch],
    ["Branch code", bank.branchCode],
  ].filter(([, value]) => !!value) : [];

  return (
    <div className="shell order-page">
      <Breadcrumbs items={[{ name: "My Account", href: "/account" }, { name: "Order confirmation" }]} />
      <div className="order-confirmation">
        <CircleCheck size={35} aria-hidden="true" />
        <div><h1>{order.status === "ON_HOLD" ? "Order received" : "Order details"}</h1><p>{order.demo && order.status === "ON_HOLD" ? "Your test order has been saved." : orderStatusMessage(order.status)}</p></div>
        <span className="order-badge" data-status={order.status}>{orderStatusLabel(order.status)}</span>
      </div>
      <dl className="order-facts">
        <div><dt>{order.demo ? "Order reference" : "Payment reference"}</dt><dd>{reference}</dd></div>
        <div><dt>Order date</dt><dd><time dateTime={order.createdAt}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(order.createdAt))}</time></dd></div>
        <div><dt>Total</dt><dd>{formatMoney(order.totals.totalCents)} USD</dd></div>
        <div><dt>Payment method</dt><dd>{order.demo ? "Demo order" : "Direct bank transfer"}</dd></div>
      </dl>
      <div className="shop-grid receipt-grid">
        <section className="shop-panel transfer-panel">
          <div className="payment-heading"><Landmark size={24} aria-hidden="true" /><h2>{order.demo || order.status !== "ON_HOLD" ? "Order information" : "Bank transfer instructions"}</h2></div>
          {order.demo ? (
            <p className="shop-note">This is a test order. Do not send a transfer. The bank details below are shown for reference only.</p>
          ) : order.status === "CANCELLED" ? (
            <p className="shop-note">This order was cancelled. Do not send a bank transfer.</p>
          ) : order.status !== "ON_HOLD" ? (
            <p className="shop-note">Your order status is {orderStatusLabel(order.status).toLowerCase()}. Keep the reference below if you need to contact us about it.</p>
          ) : bank ? (
            <p className="shop-note">Transfer <strong>{formatMoney(order.totals.totalCents)} USD</strong> to the account below. Use the payment reference to help us match the transfer. Your order will be prepared after the funds clear.</p>
          ) : (
            <p className="shop-note">Bank details are temporarily unavailable. <Link className="text-link" href="/contact">Contact us</Link> with your payment reference before making a transfer.</p>
          )}
          <dl className="bank-details">
            {bankRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            <div><dt>{order.demo ? "Order reference" : "Payment reference"}</dt><dd>{reference}</dd></div>
          </dl>
        </section>
        <section className="shop-panel shop-summary">
          <h2>Order details</h2>
          <ul className="checkout-lines">
            {order.lines.map(({ slug, name, unitCents, quantity }) => (
              <li key={slug}><span><Link href={`/products/${slug}`}>{name}</Link> <small>× {quantity}</small></span>
                <strong>{formatMoney(unitCents * quantity)}</strong></li>
            ))}
          </ul>
          <OrderTotals totals={order.totals} promoCode={order.promoCode} />
        </section>
      </div>
      <div className="order-addresses">
        <OrderAddress title="Billing address" address={order.billing} email={order.email} />
        <OrderAddress title="Shipping address" address={order.shipping} />
      </div>
      <ButtonLink href="/account" variant="outline">Back to My Account</ButtonLink>
    </div>
  );
}
