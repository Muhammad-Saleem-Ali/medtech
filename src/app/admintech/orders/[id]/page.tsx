import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OrderAddress } from "@/components/shop/OrderAddress";
import { OrderTotals } from "@/components/shop/OrderTotals";
import { getAdminOrder } from "@/lib/admin/orders";
import { adminSession } from "@/lib/admin/session";
import { formatMoney, orderIdPattern, orderReference, privateMetadata } from "@/lib/shop/model";
import { orderStatusLabel } from "@/lib/shop/order-status";
import { OrderStatusForm } from "../OrderStatusForm";

export const metadata: Metadata = { title: "Order | Administration", ...privateMetadata };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await adminSession()) redirect("/admintech");
  const { id } = await params;
  if (!orderIdPattern.test(id)) notFound();
  const order = await getAdminOrder(id);
  if (!order) notFound();

  const reference = orderReference(order.id);
  return <section>
    <header className="admin-heading">
      <div><Link href="/admintech/orders" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> All orders</Link>
        <h1>{reference}</h1><p className="shop-note">{order.user.name} · {order.email}{order.demo && " · Demo order"}</p></div>
    </header>
    <div className="shop-panel admin-order-detail-head">
      <dl className="order-facts">
        <div><dt>Order reference</dt><dd>{reference}</dd></div>
        <div><dt>Placed</dt><dd><time dateTime={order.createdAt.toISOString()}>{new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(order.createdAt)}</time></dd></div>
        <div><dt>Total</dt><dd>{formatMoney(order.totals.totalCents)} USD</dd></div>
        <div><dt>Status</dt><dd><span className="order-status" data-status={order.status}>{orderStatusLabel(order.status)}</span></dd></div>
      </dl>
      <OrderStatusForm key={order.status} id={order.id} status={order.status} />
    </div>
    <section className="shop-panel shop-summary admin-order-items">
      <h2>Order items</h2>
      <ul className="checkout-lines">{order.lines.map((line) => <li key={line.slug}>
        <span>{line.name} <small>× {line.quantity}</small></span><strong>{formatMoney(line.unitCents * line.quantity)}</strong>
      </li>)}</ul>
      <OrderTotals totals={order.totals} promoCode={order.promoCode} />
    </section>
    <div className="order-addresses">
      <OrderAddress title="Billing address" address={order.billing} email={order.email} />
      <OrderAddress title="Shipping address" address={order.shipping} />
    </div>
  </section>;
}
