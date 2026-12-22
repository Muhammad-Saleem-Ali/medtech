import { getDatabase } from "@/lib/db";
import { addressFields, isCountry, isObject, type Address, type SavedAddresses } from "./model";

export function parseAddress(value: unknown): Address | undefined {
  if (!isObject(value)) return;
  const result: Partial<Address> = {};

  for (const { key, max, required } of addressFields) {
    if (typeof value[key] !== "string") return;
    const field = value[key].trim();
    if ((required && !field) || field.length > max || field.includes("\0")) return;
    result[key] = field;
  }

  if (typeof value.country !== "string" || !isCountry(value.country)) return;
  if (!/^\d{7,}$/.test(result.phone ?? "")) return;
  return { ...result, country: value.country } as Address;
}

export async function getSavedAddresses(userId: string): Promise<SavedAddresses> {
  const rows = await getDatabase().customerAddress.findMany({ where: { userId }, omit: { userId: true } });
  const addresses: SavedAddresses = {};
  for (const { kind, useForBilling, ...address } of rows) {
    addresses[kind] = address;
    if (kind === "shipping" && useForBilling !== null) addresses.useShippingForBilling = useForBilling;
  }
  return addresses;
}
