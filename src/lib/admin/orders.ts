import { getDatabase } from "@/lib/db";
import type { Address } from "@/lib/shop/model";

export const adminOrderPageSize = 30;

export async function getAdminOrders(search: string, page: number) {
  const db = getDatabase();
  const skip = (page - 1) * adminOrderPageSize;

  if (!search) {
    const [orders, total] = await Promise.all([
      db.storeOrder.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip, take: adminOrderPageSize,
        select: { id: true, createdAt: true, email: true, demo: true, status: true, totalCents: true,
          user: { select: { name: true, email: true } } },
      }),
      db.storeOrder.count(),
    ]);
    return { orders, total };
  }

  const [matches, totals] = await Promise.all([
    db.$queryRaw<{ id: string }[]>`
      SELECT o."id" FROM "StoreOrder" o
      JOIN "user" u ON u."id" = o."userId"
      WHERE strpos(lower(u."name"), lower(${search})) > 0
        OR strpos(lower(u."email"), lower(${search})) > 0
        OR strpos(lower(o."email"), lower(${search})) > 0
        OR strpos(lower(coalesce(o."billing"->>'name', '')), lower(${search})) > 0
        OR strpos(lower(coalesce(o."shipping"->>'name', '')), lower(${search})) > 0
        OR strpos(lower(o."id"::text), lower(${search})) > 0
        OR strpos('VT-' || replace(upper(o."id"::text), '-', ''), upper(${search})) > 0
      ORDER BY o."createdAt" DESC, o."id" DESC
      LIMIT ${adminOrderPageSize} OFFSET ${skip}
    `,
    db.$queryRaw<{ count: number }[]>`
      SELECT count(*)::integer AS count FROM "StoreOrder" o
      JOIN "user" u ON u."id" = o."userId"
      WHERE strpos(lower(u."name"), lower(${search})) > 0
        OR strpos(lower(u."email"), lower(${search})) > 0
        OR strpos(lower(o."email"), lower(${search})) > 0
        OR strpos(lower(coalesce(o."billing"->>'name', '')), lower(${search})) > 0
        OR strpos(lower(coalesce(o."shipping"->>'name', '')), lower(${search})) > 0
        OR strpos(lower(o."id"::text), lower(${search})) > 0
        OR strpos('VT-' || replace(upper(o."id"::text), '-', ''), upper(${search})) > 0
    `,
  ]);
  const orders = matches.length ? await db.storeOrder.findMany({
    where: { id: { in: matches.map(({ id }) => id) } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, createdAt: true, email: true, demo: true, status: true, totalCents: true,
      user: { select: { name: true, email: true } } },
  }) : [];
  return { orders, total: totals[0]?.count ?? 0 };
}

export async function getAdminOrder(id: string) {
  const order = await getDatabase().storeOrder.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } },
      lines: { orderBy: { position: "asc" }, select: { slug: true, name: true, quantity: true, unitCents: true } } },
  });
  if (!order) return;
  return {
    ...order,
    billing: order.billing as Address,
    shipping: order.shipping as Address,
    totals: {
      subtotalCents: Number(order.subtotalCents), discountCents: Number(order.discountCents),
      shippingCents: Number(order.shippingCents), taxCents: Number(order.taxCents), totalCents: Number(order.totalCents),
    },
  };
}
