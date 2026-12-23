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
  const bank = order.demo ? (details.placeholder ? details : undefined) : (details.placeholder ? undefined : details);
  const bankRows = bank ? [
    ["Account holder", bank.holder],
    ["Bank", bank.name],
    ["Account number", bank.account],
    ["IBAN", bank.iban],
    ["SWIFT / BIC", bank.swift],
    ["Routing number", bank.routing],
    ["Branch", bank.branch],
  ].filter(([, value]) => !!value) : [];

  return (
    <div className="shell order-page">
      <Breadcrumbs items={[{ name: "My Account", href: "/account" }, { name: "Order confirmation" }]} />
      <div className="order-confirmation">
        <CircleCheck size={35} aria-hidden="true" />
        <div><h1>Order received</h1><p>{order.demo ? "Your demo order has been saved." : "Your order is awaiting payment by direct bank transfer."}</p></div>
        <span className="order-badge">{order.demo ? "Demo order" : "Awaiting payment"}</span>
      </div>
      <dl className="order-facts">
        <div><dt>{order.demo ? "Order reference" : "Payment reference"}</dt><dd>{reference}</dd></div>
        <div><dt>Order date</dt><dd><time dateTime={order.createdAt}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(order.createdAt))}</time></dd></div>
        <div><dt>Total</dt><dd>{formatMoney(order.totals.totalCents)} USD</dd></div>
        <div><dt>Payment method</dt><dd>{order.demo ? "Demo — no payment" : "Direct bank transfer"}</dd></div>
      </dl>
      <div className="shop-grid receipt-grid">
        <section className="shop-panel transfer-panel">
          <div className="payment-heading"><Landmark size={24} aria-hidden="true" /><h2>{order.demo ? "Demo order information" : "Bank transfer instructions"}</h2></div>
          {order.demo ? (
            <p className="shop-note">This is a demo order. No transfer is required. {bank ? "The bank details below are placeholders for testing only. Do not send money to them." : "Live orders display the merchant’s verified bank details here."}</p>
          ) : bank ? (
            <p className="shop-note">Transfer <strong>{formatMoney(order.totals.totalCents)} USD</strong> to the account below. Include the payment reference so the transfer can be matched to your order.</p>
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
          <OrderTotals totals={order.totals} />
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
