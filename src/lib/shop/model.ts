export const maxQuantity = 99;
export const maxCartLines = 100;
export const minPasswordLength = 8;
export const maxPasswordLength = 128;

export type CartLine = { slug: string; quantity: number };
export type CartItem = CartLine & { name: string; productSlug?: string; image?: string };
export type CartChange = { type: "add"; slug: string; quantity: number } | { type: "set"; slug: string; quantity: number } | { type: "import"; lines: CartLine[] };
export type CartMutation = Exclude<CartChange, { type: "import" }>;
export type CartStatus = "saved" | "maximum" | "full" | "unavailable";
export type OrderLine = CartLine & { name: string; unitCents: number };

export const productSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCartLines(value: unknown): CartLine[] | undefined {
  if (!Array.isArray(value) || value.length > maxCartLines) return;
  const lines = new Map<string, number>();
  for (const line of value as unknown[]) {
    if (!isObject(line) || typeof line.slug !== "string" || line.slug.length > 160 || !productSlugPattern.test(line.slug) ||
      lines.has(line.slug) || typeof line.quantity !== "number" || !Number.isInteger(line.quantity) ||
      line.quantity < 1 || line.quantity > maxQuantity) return;
    lines.set(line.slug, line.quantity);
  }
  return [...lines].map(([slug, quantity]) => ({ slug, quantity }));
}

export function cartUnitCount(lines: CartLine[], pending: CartMutation[] = []) {
  const quantities = new Map(lines.map(({ slug, quantity }) => [slug, quantity]));
  for (const change of pending) {
    const current = quantities.get(change.slug) ?? 0;
    const next = change.type === "add" ? Math.min(maxQuantity, current + change.quantity) : change.quantity;
    if (next > 0) quantities.set(change.slug, next);
    else quantities.delete(change.slug);
  }
  return [...quantities.values()].reduce((total, quantity) => total + quantity, 0);
}

export type PriceList = Record<string, number>;

export function getUnitPrice(prices: PriceList, slug: string) {
  return Object.hasOwn(prices, slug) ? prices[slug] : 0;
}

export type Address = {
  name: string;
  company: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  phone: string;
};

export type AddressKind = "shipping" | "billing";
export type SavedAddresses = { shipping?: Address; billing?: Address; useShippingForBilling?: boolean };

export function usesShippingForBilling(addresses: SavedAddresses) {
  return addresses.useShippingForBilling ?? !addresses.billing;
}

export type Totals = {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
};

export type ShopPricing = {
  prices: PriceList;
  shippingCents: number;
  taxBasisPoints: number;
  countries: string[];
  demo: boolean;
  available: boolean;
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatMoney(cents: number) {
  return money.format(cents / 100);
}

export const firstOrderPromoCode = "FIRST15";

export function firstOrderDiscountCents(subtotalCents: number) {
  return Math.round(subtotalCents * 0.15);
}

export function calculateTotals(subtotalCents: number, shippingCents: number, taxBasisPoints: number, discountCents = 0): Totals {
  const discountedSubtotal = subtotalCents - discountCents;
  const taxCents = Math.round(discountedSubtotal * taxBasisPoints / 10_000);
  return { subtotalCents, discountCents, shippingCents, taxCents, totalCents: discountedSubtotal + shippingCents + taxCents };
}

export const orderIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export function orderReference(id: string) {
  return `VT-${id.replaceAll("-", "").toUpperCase()}`;
}

export const accountTabs = ["profile", "orders", "addresses", "cart"] as const;
export type AccountTab = (typeof accountTabs)[number];

export function accountTabHref(tab: AccountTab) {
  return tab === "profile" ? "/account" : `/account?tab=${tab}`;
}

export function accountDestination(value: string | string[] | undefined) {
  if (value === "/checkout") return value;
  const tab = accountTabs.find((tab) => accountTabHref(tab) === value);
  if (tab) return accountTabHref(tab);
  if (typeof value === "string" && value.startsWith("/products/") && value.length <= 170 && productSlugPattern.test(value.slice(10))) return value;
  if (typeof value === "string" && value.startsWith("/orders/") && orderIdPattern.test(value.slice(8))) return value;
  return "/account";
}

export const privateMetadata = { robots: { index: false, follow: false }, referrer: "no-referrer" } as const;

const countryCodes = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW";
const regions = new Intl.DisplayNames(["en"], { type: "region" });

export const countries = countryCodes.split(" ").map((code) => ({ code, name: regions.of(code) ?? code }))
  .sort((a, b) => a.name.localeCompare(b.name, "en"));

export function countryName(code: string) {
  return countries.find((country) => country.code === code)?.name ?? code;
}

export function isCountry(code: string) {
  return countries.some((country) => country.code === code);
}

export const addressFields = [
  { key: "name", label: "Full name", autoComplete: "name", max: 100, required: true },
  { key: "company", label: "Clinic or company", autoComplete: "organization", max: 120, required: false },
  { key: "line1", label: "Street address", autoComplete: "address-line1", max: 160, required: true },
  { key: "line2", label: "Apartment, suite or unit", autoComplete: "address-line2", max: 120, required: false },
  { key: "city", label: "City", autoComplete: "address-level2", max: 100, required: true },
  { key: "region", label: "State or province", autoComplete: "address-level1", max: 100, required: false },
  { key: "postalCode", label: "ZIP or postal code", autoComplete: "postal-code", max: 24, required: false },
  { key: "phone", label: "Phone", autoComplete: "tel", max: 35, required: true },
] as const;

export function readAddress(data: FormData, kind: AddressKind) {
  return {
    ...Object.fromEntries(addressFields.map(({ key }) => [key, String(data.get(`${kind}-${key}`) ?? "")])),
    country: String(data.get(`${kind}-country`) ?? ""),
  } as Address;
}
