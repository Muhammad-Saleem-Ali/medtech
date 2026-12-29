import { Prisma } from "@/generated/prisma/client";
import { purchasableProduct } from "@/lib/catalog";
import { getDatabase } from "@/lib/db";
import { parseAddress } from "./addresses";
import { lockCart } from "./cart";
import { getShopPricing } from "./config";
import type { OrderStatus } from "./order-status";
import {
  calculateTotals, firstOrderDiscountCents, firstOrderPromoCode, getUnitPrice, isObject, orderIdPattern, parseCartLines,
  type Address, type CartLine, type OrderLine, type ShopPricing, type Totals,
} from "./model";

type Order = {
  id: string;
  createdAt: string;
  demo: boolean;
  status: OrderStatus;
  email: string;
  billing: Address;
  shipping: Address;
  lines: OrderLine[];
  totals: Totals;
  promoCode: string | null;
};

type CheckoutInput = {
  key: string;
  lines: CartLine[];
  billing: Address;
  shipping: Address;
  expectedTotalCents: number;
  promoCode: string | null;
  termsAccepted: true;
};

export type OrderResult = { orderId: string } | { error: string };

export function parseCheckout(value: unknown): CheckoutInput | { error: string } {
  if (!isObject(value) || typeof value.key !== "string" || !orderIdPattern.test(value.key) ||
    typeof value.expectedTotalCents !== "number" || !Number.isSafeInteger(value.expectedTotalCents)) {
    return { error: "We couldn’t read your checkout. Refresh the page and try again." };
  }
  if (value.termsAccepted !== true) return { error: "Agree to the Terms and Conditions before placing your order." };

  const billing = parseAddress(value.billing);
  const shipping = parseAddress(value.shipping);
  if (!billing || !shipping) return { error: "Check both addresses, including the country, state or province, and phone number." };

  const lines = parseCartLines(value.lines);
  if (!lines) return { error: "Check the items and quantities in your cart." };
  if (!lines.length) return { error: "Add at least one product to your cart." };

  const promoCode = typeof value.promoCode === "string" ? value.promoCode.trim().toUpperCase() : null;
  if (promoCode && promoCode !== firstOrderPromoCode) return { error: "This promo code is not valid." };

  return { key: value.key, lines, billing, shipping, expectedTotalCents: value.expectedTotalCents, promoCode, termsAccepted: true };
}

export async function isFirstOrderEligible(userId: string) {
  return !(await getDatabase().storeOrder.findFirst({ where: { userId }, select: { id: true } }));
}

export async function recordOrder(
  owner: { id: string; email: string },
  input: CheckoutInput,
  pricing: ShopPricing,
  cartId: string | undefined,
): Promise<OrderResult> {
  const db = getDatabase();
  const match = { where: { userId_checkoutKey: { userId: owner.id, checkoutKey: input.key } }, select: { id: true } } as const;

  try {
    return await db.$transaction(async (tx): Promise<OrderResult> => {
      const hasCart = cartId && await lockCart(tx, cartId);
      await tx.$queryRaw`SELECT id FROM "user" WHERE id = ${owner.id} FOR UPDATE`;
      const existing = await tx.storeOrder.findUnique(match);
      if (existing) return { orderId: existing.id };
      if (!pricing.available) return { error: "Online checkout is currently unavailable. Contact us to order." };
      if (!pricing.countries.includes(input.shipping.country)) return { error: "We don’t currently ship to the selected shipping country." };
      if (!hasCart) return { error: "Your cart has expired. Open your cart to review your items." };

      const items = await tx.cartItem.findMany({ where: { cartId }, select: { slug: true, quantity: true } });
      const bySlug = new Map(items.map((item) => [item.slug, item]));
      const changed = { error: "Your cart changed. Review the updated items before placing your order." };
      if (items.length !== input.lines.length) return changed;

      const products = await tx.product.findMany({
        where: { ...purchasableProduct, slug: { in: items.map(({ slug }) => slug) } },
        select: { slug: true, name: true, unitCents: true },
      });
      const productBySlug = new Map(products.map((product) => [product.slug, product]));
      const prices = getShopPricing(products).prices;

      const lines: OrderLine[] = [];
      for (const line of input.lines) {
        const item = bySlug.get(line.slug);
        if (item?.quantity !== line.quantity) return changed;
        const product = productBySlug.get(line.slug);
        const unitCents = getUnitPrice(prices, line.slug);
        if (!product || !unitCents) return { error: "An item in your cart is unavailable. Review your cart before continuing." };
        lines.push({ ...line, name: product.name, unitCents });
      }

      const subtotal = lines.reduce((sum, line) => sum + line.unitCents * line.quantity, 0);
      if (input.promoCode && await tx.storeOrder.findFirst({ where: { userId: owner.id }, select: { id: true } })) {
        return { error: "FIRST15 is available only on your first order." };
      }
      const discount = input.promoCode ? firstOrderDiscountCents(subtotal) : 0;
      const totals = calculateTotals(subtotal, pricing.shippingCents, discount);
      if (totals.totalCents !== input.expectedTotalCents) {
        return { error: "The order total has changed. Refresh checkout to review the updated amount." };
      }

      const order = await tx.storeOrder.create({
        data: {
          userId: owner.id, checkoutKey: input.key, demo: pricing.demo, status: "ON_HOLD", email: owner.email,
          billing: input.billing, shipping: input.shipping, ...totals, promoCode: input.promoCode,
          lines: { create: lines.map((line, position) => ({ ...line, position })) },
        },
        select: { id: true },
      });
      await tx.cartItem.deleteMany({ where: { cartId } });
      return { orderId: order.id };
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const existing = await db.storeOrder.findUnique(match);
      if (existing) return { orderId: existing.id };
    }
    throw error;
  }
}

export async function getOrder(id: string, userId: string): Promise<Order | undefined> {
  const order = await getDatabase().storeOrder.findUnique({
    where: { id, userId },
    include: { lines: { orderBy: { position: "asc" }, select: { slug: true, name: true, unitCents: true, quantity: true } } },
  });
  if (!order) return;
  return {
    id: order.id, createdAt: order.createdAt.toISOString(), demo: order.demo, status: order.status, email: order.email, promoCode: order.promoCode,
    billing: order.billing as Address, shipping: order.shipping as Address, lines: order.lines,
    totals: {
      subtotalCents: Number(order.subtotalCents), discountCents: Number(order.discountCents), shippingCents: Number(order.shippingCents),
      taxCents: Number(order.taxCents), totalCents: Number(order.totalCents),
    },
  };
}

export const orderHistoryPageSize = 16;

export async function getOrderHistory(userId: string, page = 1) {
  const db = getDatabase();
  const [orders, total] = await Promise.all([db.storeOrder.findMany({
    where: { userId }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * orderHistoryPageSize, take: orderHistoryPageSize,
    select: { id: true, createdAt: true, demo: true, status: true, totalCents: true },
  }), db.storeOrder.count({ where: { userId } })]);
  return { orders: orders.map((order) => ({ ...order, totalCents: Number(order.totalCents) })), total };
}
