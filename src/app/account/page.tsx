import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Suspense } from "react";
import { AccountTabs } from "@/components/shop/AccountTabs";
import { CartPageContent } from "@/components/shop/CartPageContent";
import { ButtonLink } from "@/components/ui/Button";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { LoadingStatus } from "@/components/ui/LoadingStatus";
import { NumberPagination } from "@/components/ui/NumberPagination";
import { SavedAddressCard } from "@/components/shop/SavedAddressCard";
import { SignOutButton } from "@/components/shop/SignOutButton";
import { PageIntro } from "@/components/ui/PageIntro";
import { getSavedAddresses } from "@/lib/shop/addresses";
import { accountTabHref, accountTabs, formatMoney, orderReference, privateMetadata, usesShippingForBilling, type AccountTab } from "@/lib/shop/model";
import { getOrderHistory, orderHistoryPageSize } from "@/lib/shop/orders";
import { pageCount, paginationHref, parsePage } from "@/lib/pagination";
import { orderStatusLabel } from "@/lib/shop/order-status";
import { requireShopSession } from "@/lib/shop/session";

export const metadata: Metadata = { title: "My Account", ...privateMetadata };

const orderDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[]; page?: string | string[] }> }) {
  const { tab, page } = await searchParams;
  const selected = accountTabs.find((section) => section === tab) ?? "profile";
  const { user } = await requireShopSession(accountTabHref(selected));

  return (
    <>
      <PageIntro name="My Account" title="My account" description="Manage your addresses and find your orders and payment instructions." />
      <AccountTabs selected={selected}><AccountPanel tab={selected} user={user} orderPage={parsePage(page)} /></AccountTabs>
    </>
  );
}

function AccountPanel({ tab, user, orderPage }: { tab: AccountTab; user: { id: string; name: string; email: string }; orderPage: number }) {
  switch (tab) {
    case "profile":
      return (
        <section className="shop-panel account-heading">
          <div>
            <h2>Profile</h2>
            <dl className="account-profile">
              <div><dt>Name</dt><dd>{user.name}</dd></div>
              <div><dt>Email</dt><dd>{user.email}</dd></div>
            </dl>
          </div>
          <SignOutButton />
        </section>
      );
    case "orders":
      return (
        <section className="shop-panel">
          <h2>Order history</h2>
          <Suspense fallback={<LoadingStatus>Loading your orders…</LoadingStatus>}>
            <AccountOrders userId={user.id} page={orderPage} />
          </Suspense>
        </section>
      );
    case "addresses":
      return (
        <section className="shop-panel">
          <h2>Saved addresses</h2>
          <Suspense fallback={<LoadingStatus>Loading your addresses…</LoadingStatus>}>
            <AccountAddresses userId={user.id} name={user.name} />
          </Suspense>
        </section>
      );
    case "cart":
      return <div className="account-cart"><CartPageContent /></div>;
  }
}

async function AccountOrders({ userId, page }: { userId: string; page: number }) {
  const { orders, total } = await getOrderHistory(userId, page);
  const pages = pageCount(total, orderHistoryPageSize);
  if (page > pages) redirect(paginationHref("/account", pages, { tab: "orders" }));
  if (!orders.length) return <div className="shop-empty-history"><p>You haven’t placed an order yet.</p><ButtonLink href="/products" variant="outline" arrow>Browse Products</ButtonLink></div>;

  return (
    <><ul className="order-history-list">
      {orders.map((order) => (
        <li key={order.id}>
          <div>
            <strong><time dateTime={order.createdAt.toISOString()}>{orderDate.format(order.createdAt)}</time></strong>
            <p className="shop-note"><span className="order-status" data-status={order.status}>{orderStatusLabel(order.status)}</span>{order.demo && " · Demo order"}</p>
          </div>
          <strong>{formatMoney(order.totalCents)}</strong>
          <Link className="text-link" href={`/orders/${order.id}`} aria-label={`View order ${orderReference(order.id)}`}>
            View Order <LinkFeedback><ArrowUpRight size={15} aria-hidden="true" /></LinkFeedback>
          </Link>
        </li>
      ))}
    </ul><NumberPagination pathname="/account" page={page} pages={pages} label="Order history pages" tab="orders" /></>
  );
}

async function AccountAddresses({ userId, name }: { userId: string; name: string }) {
  const addresses = await getSavedAddresses(userId);
  return <SavedAddressCard name={name} address={addresses.shipping} useForBilling={usesShippingForBilling(addresses)} />;
}
