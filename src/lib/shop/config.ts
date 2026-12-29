import type { CatalogVariant } from "@/data/products";
import { isCountry, type PriceList, type ShopPricing } from "./model";

type ProductPrice = Pick<CatalogVariant, "slug" | "unitCents">;

function authUrl() {
  const raw = process.env.BETTER_AUTH_URL || process.env.SITE_URL;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url : undefined;
  } catch {
    return undefined;
  }
}

function configuredAuthHost(value: string | undefined, protocol = false) {
  if (!value) return undefined;
  try {
    const url = new URL(protocol ? value : `https://${value}`);
    return url.hostname && url.pathname === "/" && !url.search && !url.hash ? url.host : undefined;
  } catch {
    return undefined;
  }
}

export function getAuthAllowedHosts() {
  const configured = [process.env.BETTER_AUTH_URL, process.env.SITE_URL]
    .map((value) => configuredAuthHost(value, true));
  const deployment = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
    .map((value) => configuredAuthHost(value));
  const local = process.env.NODE_ENV === "development" ? ["localhost:*", "127.0.0.1:*", "[::1]:*"] : [];
  return [...new Set([...configured, ...deployment, ...local].filter((host): host is string => !!host))];
}

export function isDemoStore() {
  const url = authUrl();
  const local = !url || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  return local && (process.env.STORE_DEMO_MODE === "1" ||
    (process.env.NODE_ENV === "development" && process.env.STORE_DEMO_MODE !== "0"));
}

export function getAuthSettings() {
  const demo = isDemoStore();
  const url = authUrl();
  const secret = process.env.BETTER_AUTH_SECRET;
  const origin = url?.origin ?? (demo ? "http://localhost:3000" : undefined);
  const demoMailPath = demo ? process.env.STORE_DEMO_MAIL_PATH?.trim() : undefined;
  const emailEnabled = demo
    ? !!demoMailPath
    : !!(process.env.RESEND_API_KEY?.trim() && process.env.AUTH_FROM_EMAIL?.trim());
  const available = !!process.env.DATABASE_URL && !!secret && secret.length >= 32 &&
    (demo || url?.protocol === "https:");
  return { demo, demoMailPath, emailEnabled, origin, secret, available };
}

// Account details supplied by the merchant for bank-transfer orders.
const providedBankDetails = {
  name: "MCB BANK LTD",
  holder: "Euro Surg",
  account: "1497039371013799",
  iban: "PK44MUCB1497039371013799",
  swift: "MUCBPKKAXXX",
  routing: undefined,
  branch: "Emporium Mall Branch, Johar Town, Lahore",
  branchCode: "1762",
  placeholder: false,
} as const;

// Only demo orders may display these values; never use them for payment instructions.
const sampleBankDetails = {
  name: "Sample Bank (demo only)",
  holder: "Vetora Demo Account",
  account: "0000000000",
  iban: undefined,
  swift: undefined,
  routing: undefined,
  branch: undefined,
  branchCode: undefined,
  placeholder: true,
} as const;

export function getBankDetails() {
  const name = process.env.STORE_BANK_NAME?.trim();
  const holder = process.env.STORE_BANK_ACCOUNT_NAME?.trim();
  const account = process.env.STORE_BANK_ACCOUNT_NUMBER?.trim();
  const iban = process.env.STORE_BANK_IBAN?.trim();
  const swift = process.env.STORE_BANK_SWIFT?.trim();
  const routing = process.env.STORE_BANK_ROUTING?.trim();
  const branch = process.env.STORE_BANK_BRANCH?.trim();
  const branchCode = process.env.STORE_BANK_BRANCH_CODE?.trim();
  if (![name, holder, account, iban, swift, routing, branch, branchCode].some(Boolean)) return providedBankDetails;
  if (!name || !holder || (!account && !iban)) return sampleBankDetails;

  return {
    name, holder, account, iban,
    swift, routing, branch, branchCode,
    placeholder: false,
  };
}

function configuredPrices(products: ProductPrice[]): PriceList {
  const override = process.env.STORE_PRICES_JSON?.trim();
  if (!override) {
    return Object.fromEntries(products.flatMap(({ slug, unitCents }) => unitCents && unitCents > 0 ? [[slug, unitCents]] : []));
  }

  const slugs = new Set(products.map(({ slug }) => slug));
  try {
    const entries = Object.entries(JSON.parse(override));
    return Object.fromEntries(entries.filter(([slug, cents]) =>
      slugs.has(slug) && typeof cents === "number" && Number.isSafeInteger(cents) && cents > 0 && cents <= 10_000_000,
    )) as PriceList;
  } catch {
    return {};
  }
}

function nonnegativeInteger(value: string | undefined, max: number) {
  if (!value || !/^\d+$/.test(value)) return undefined;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= max ? number : undefined;
}

export function getShopPricing(products: ProductPrice[]): ShopPricing {
  const prices = configuredPrices(products);
  const shipping = nonnegativeInteger(process.env.STORE_SHIPPING_CENTS, 1_000_000);
  const tax = nonnegativeInteger(process.env.STORE_TAX_BPS, 10_000);
  const countries = [...new Set((process.env.STORE_SHIP_TO_COUNTRIES ?? "").toUpperCase().split(/[\s,]+/).filter(isCountry))];
  const bank = getBankDetails();
  const demo = isDemoStore() || bank.placeholder || shipping === undefined || tax === undefined || countries.length === 0;
  const available = getAuthSettings().available && Object.keys(prices).length > 0;

  return {
    prices,
    shippingCents: shipping ?? 0,
    taxBasisPoints: tax ?? 0,
    countries: countries.length ? countries : ["US", "GB", "PK", "CA", "AU"],
    demo,
    available,
  };
}
