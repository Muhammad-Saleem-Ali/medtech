"use server";

import { cookies } from "next/headers";
import { getCatalog } from "@/lib/catalog";
import { cartCookie, cartIdFromCookie } from "@/lib/shop/cart";
import { getShopPricing } from "@/lib/shop/config";
import { parseCheckout, recordOrder, type OrderResult } from "@/lib/shop/orders";
import { getShopSession } from "@/lib/shop/session";

export async function placeOrder(value: unknown): Promise<OrderResult | { signIn: true }> {
  try {
    const session = await getShopSession();
    if (!session) return { signIn: true };
    const input = parseCheckout(value);
    if ("error" in input) return input;
    const [{ saleProducts }, cookieStore] = await Promise.all([getCatalog(), cookies()]);
    return await recordOrder(session.user, input, getShopPricing(saleProducts), cartIdFromCookie(cookieStore.get(cartCookie)?.value));
  } catch {
    console.error("Order could not be recorded.");
    return { error: "We couldn’t confirm the order. Try again, or check your order history." };
  }
}
