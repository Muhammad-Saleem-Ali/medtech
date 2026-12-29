import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { productImageUrl, starterProductImageUrl } from "@/data/products";
import { purchasableProduct } from "@/lib/catalog";
import { getDatabase } from "@/lib/db";
import {
  isObject, maxCartLines, maxQuantity, orderIdPattern, parseCartLines, productSlugPattern,
  type CartChange, type CartItem, type CartStatus,
} from "./model";

export const cartCookie = "vetora-cart";
export const cartLifetimeSeconds = 30 * 24 * 60 * 60;
const coverPhoto = { select: { id: true }, orderBy: [{ position: "asc" }, { id: "asc" }], take: 1 } satisfies Prisma.Product$imagesArgs;
const cartSelect = { slug: true, quantity: true, product: { select: {
  name: true, managed: true, active: true, images: coverPhoto,
  parent: { select: { slug: true, managed: true, active: true, hasVariants: true, images: coverPhoto } },
} } } satisfies Prisma.CartItemSelect;

export function cartIdFromCookie(value: string | undefined) {
  return value && orderIdPattern.test(value) ? value : undefined;
}

export function parseCartChange(value: unknown): CartChange | undefined {
  if (!isObject(value)) return;
  if (value.type === "import") {
    const lines = parseCartLines(value.lines);
    if (lines?.length) return { type: "import", lines };
    return;
  }
  if (typeof value.slug !== "string" || value.slug.length > 160 || !productSlugPattern.test(value.slug)) return;
  if (value.type === "add") {
    const quantity = value.quantity === undefined ? 1 : value.quantity;
    if (typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 1 && quantity <= maxQuantity) {
      return { type: "add", slug: value.slug, quantity };
    }
    return;
  }
  if (value.type === "set" && typeof value.quantity === "number" && Number.isInteger(value.quantity) &&
    value.quantity >= 0 && value.quantity <= maxQuantity) return { type: "set", slug: value.slug, quantity: value.quantity };
}

function presentCart(items: Prisma.CartItemGetPayload<{ select: typeof cartSelect }>[]): CartItem[] {
  return items.map(({ slug, quantity, product }) => {
    const { parent } = product;
    const visible = product.managed && product.active && (!parent || (parent.managed && parent.active && parent.hasVariants));
    const photo = visible ? product.images[0] ?? parent?.images[0] : undefined;
    const image = visible ? (photo ? productImageUrl(photo.id) : starterProductImageUrl(parent?.slug ?? slug)) : undefined;
    return { slug, quantity, name: product.name, productSlug: parent?.slug, image: image ?? undefined };
  });
}

export async function readCart(id: string | undefined) {
  if (!id) return [];
  const items = await getDatabase().cartItem.findMany({
    where: { cartId: id, cart: { expiresAt: { gt: new Date() } } }, select: cartSelect, orderBy: { slug: "asc" },
  });
  return presentCart(items);
}

export async function lockCart(tx: Prisma.TransactionClient, id: string | undefined) {
  if (!id) return false;
  const now = new Date();
  // Updating the cart row serializes item changes and checkout for this browser.
  const { count } = await tx.cart.updateMany({
    where: { id, expiresAt: { gt: now } }, data: { expiresAt: new Date(now.getTime() + cartLifetimeSeconds * 1000) },
  });
  return count > 0;
}

async function applyChange(tx: Prisma.TransactionClient, cartId: string, change: CartChange): Promise<CartStatus> {
  if (change.type === "import") {
    const { count } = await tx.cart.updateMany({ where: { id: cartId, legacyImported: false }, data: { legacyImported: true } });
    if (count) {
      const [products, existing] = await Promise.all([
        tx.product.findMany({ where: { ...purchasableProduct, slug: { in: change.lines.map(({ slug }) => slug) } }, select: { slug: true } }),
        tx.cartItem.count({ where: { cartId } }),
      ]);
      const slugs = new Set(products.map(({ slug }) => slug));
      const data = change.lines.filter(({ slug }) => slugs.has(slug)).slice(0, maxCartLines - existing);
      await tx.cartItem.createMany({ data: data.map((line) => ({ ...line, cartId })), skipDuplicates: true });
    }
    return "saved";
  }

  const { slug } = change;
  if (change.type === "set" && change.quantity === 0) {
    await tx.cartItem.deleteMany({ where: { cartId, slug } });
    return "saved";
  }

  const product = await tx.product.findFirst({ where: { slug, ...purchasableProduct }, select: { slug: true } });
  if (!product) return "unavailable";
  const key = { cartId, slug };
  const existing = await tx.cartItem.findUnique({ where: { cartId_slug: key }, select: { quantity: true } });
  const quantity = change.type === "add" ? (existing?.quantity ?? 0) + change.quantity : change.quantity;
  if (quantity > maxQuantity) return "maximum";
  if (!existing && await tx.cartItem.count({ where: { cartId } }) >= maxCartLines) return "full";
  await tx.cartItem.upsert({ where: { cartId_slug: key }, create: { ...key, quantity }, update: { quantity } });
  return "saved";
}

export function changeCart(cookieId: string | undefined, change: CartChange) {
  return getDatabase().$transaction(async (tx) => {
    let id = cookieId;
    if (!id || !await lockCart(tx, id)) {
      id = randomUUID();
      await tx.cart.create({ data: { id, expiresAt: new Date(Date.now() + cartLifetimeSeconds * 1000) } });
    }
    const status = await applyChange(tx, id, change);
    const items = await tx.cartItem.findMany({ where: { cartId: id }, select: cartSelect, orderBy: { slug: "asc" } });
    return { id, status, lines: presentCart(items) };
  });
}
