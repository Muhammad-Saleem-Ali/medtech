"use server";

import { revalidatePath } from "next/cache";
import { getDatabase } from "@/lib/db";
import { parseAddress } from "@/lib/shop/addresses";
import type { Address } from "@/lib/shop/model";
import { getShopSession } from "@/lib/shop/session";

export async function updateSavedAddress(value: unknown, useForBilling: unknown): Promise<{ address: Address | null } | { error: string }> {
  if (typeof useForBilling !== "boolean") return { error: "Choose whether to use this address for billing." };
  const address = value === null ? null : parseAddress(value);
  if (address === undefined) return { error: "Check the address fields, including the country, state or province, and phone number." };

  try {
    const session = await getShopSession();
    if (!session) return { error: "Sign in again to manage your addresses." };
    const key = { userId: session.user.id, kind: "shipping" } as const;
    const db = getDatabase();
    if (address) {
      const data = { ...address, useForBilling };
      await db.customerAddress.upsert({ where: { userId_kind: key }, create: { ...key, ...data }, update: data });
    } else {
      await db.customerAddress.deleteMany({ where: key });
    }
    revalidatePath("/account");
    revalidatePath("/checkout");
    return { address };
  } catch {
    console.error("Saved address update failed.");
    return { error: "We couldn’t update your address. Please try again." };
  }
}
