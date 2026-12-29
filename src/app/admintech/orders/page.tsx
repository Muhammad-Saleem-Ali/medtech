import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { adminSession } from "@/lib/admin/session";
import { adminOrderPageSize, getAdminOrders } from "@/lib/admin/orders";
import { formatMoney, orderReference, privateMetadata } from "@/lib/shop/model";
import { orderStatusLabel } from "@/lib/shop/order-status";
import { OrderStatusForm } from "./OrderStatusForm";

export const metadata: Metadata = { title: "Orders | Administration", ...privateMetadata };

const orderDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default async function AdminOrdersPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  if (!await adminSession()) redirect("/admintech");
  const params = await searchParams;
  const search = (typeof params.q === "string" ? params.q : "").trim().slice(0, 120);
  const rawPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 10_000) : 1;
  const { orders, total } = await getAdminOrders(search, page);
  const pages = Math.max(1, Math.ceil(total / adminOrderPageSize));
  const pageHref = (number: number) => `/admintech/orders?${new URLSearchParams({ ...(search ? { q: search } : {}), page: String(number) })}`;
  if (page > pages) redirect(pageHref(pages));

  return <section>
    <header className="admin-heading">
      <div><Link href="/admintech" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Administration</Link>
        <h1>Orders</h1><p className="shop-note">Review orders and update their status.</p></div>
    </header>
    <form className="shop-panel admin-order-search" action="/admintech/orders" method="get">
      <label htmlFor="admin-order-query">Search by customer name, email, or order ID</label>
      <div>
        <input id="admin-order-query" name="q" type="search" defaultValue={search} maxLength={120} placeholder="Name, email, UUID, or VT- reference" />
        <button className="button button--primary" type="submit">Search</button>
        {search && <Link className="text-link" href="/admintech/orders">Clear</Link>}
      </div>
    </form>
    <p className="shop-note admin-order-count">{total} {search ? "matching" : "total"} {total === 1 ? "order" : "orders"}</p>
    {orders.length ? <div className="shop-panel admin-table admin-orders-table"><table>
      <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Update status</th></tr></thead>
      <tbody>{orders.map((order) => <tr key={order.id}>
        <th scope="row"><Link className="text-link" href={`/admintech/orders/${order.id}`}>{orderReference(order.id)}</Link></th>
        <td>{order.user.name}<span className="admin-order-email">{order.email}</span></td>
        <td><time dateTime={order.createdAt.toISOString()}>{orderDate.format(order.createdAt)}</time></td>
        <td>{formatMoney(Number(order.totalCents))}</td>
        <td><span className="order-status" data-status={order.status}>{orderStatusLabel(order.status)}</span>{order.demo && <span className="admin-order-email">Demo</span>}</td>
        <td><OrderStatusForm key={`${order.id}:${order.status}`} id={order.id} status={order.status} /></td>
      </tr>)}</tbody>
    </table></div> : <div className="shop-panel"><h2>No orders found</h2><p className="shop-note">{search ? "Try a different name, email, or order reference." : "Customer orders will appear here."}</p></div>}
    {total > adminOrderPageSize && <nav className="admin-order-pages" aria-label="Order pages">
      {page > 1 && <Link className="button button--outline" href={pageHref(page - 1)}>Previous</Link>}
      <span>Page {page} of {pages}</span>
      {page < pages && <Link className="button button--outline" href={pageHref(page + 1)}>Next</Link>}
    </nav>}
  </section>;
}
