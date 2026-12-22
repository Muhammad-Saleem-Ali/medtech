import type { CatalogProduct } from "@/data/products";
import { getUnitPrice, isCountry, type PriceList, type ShopPricing } from "./model";

const demoPrices: PriceList = {
  "metzenbaum-dissecting-scissors": 4000,
  "barrier-surgeon-gown": 7500,
  "dental-extraction-kit": 55000,
  "spay-pack-color-coated": 65000,
  "kelly-hemostatic-forceps": 6400,
  "gelpi-retractor": 14500,
  "olsen-hegar-needle-holder": 11900,
  "atraumatic-dental-forceps": 18900,
  "24x24-barrier-pack-wrap": 2500,
  "patient-drape-lg": 3500,
  "sterilization-trays-for-instruments": 3600,
};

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

export function getBankDetails() {
  const name = process.env.STORE_BANK_NAME?.trim();
  const holder = process.env.STORE_BANK_ACCOUNT_NAME?.trim();
  const account = process.env.STORE_BANK_ACCOUNT_NUMBER?.trim();
  const iban = process.env.STORE_BANK_IBAN?.trim();
  if (!name || !holder || (!account && !iban)) return undefined;

  return {
    name, holder, account, iban,
    swift: process.env.STORE_BANK_SWIFT?.trim(),
    routing: process.env.STORE_BANK_ROUTING?.trim(),
    branch: process.env.STORE_BANK_BRANCH?.trim(),
  };
}

function configuredPrices(products: CatalogProduct[]): PriceList {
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

export function getShopPricing(products: CatalogProduct[]): ShopPricing {
  if (isDemoStore()) {
    const prices = Object.fromEntries(products.flatMap(({ slug, unitCents }) => {
      const cents = unitCents ?? getUnitPrice(demoPrices, slug);
      return cents ? [[slug, cents]] : [];
    }));
    return { prices, shippingCents: 1800, taxBasisPoints: 0, countries: ["US", "GB", "PK", "CA", "AU"], demo: true, available: getAuthSettings().available };
  }

  const prices = configuredPrices(products);
  const shipping = nonnegativeInteger(process.env.STORE_SHIPPING_CENTS, 1_000_000);
  const tax = nonnegativeInteger(process.env.STORE_TAX_BPS, 10_000);
  const countries = [...new Set((process.env.STORE_SHIP_TO_COUNTRIES ?? "").toUpperCase().split(/[\s,]+/).filter(isCountry))];
  const available = getAuthSettings().available && !!getBankDetails() && Object.keys(prices).length > 0 &&
    shipping !== undefined && tax !== undefined && countries.length > 0;

  return { prices, shippingCents: shipping ?? 0, taxBasisPoints: tax ?? 0, countries, demo: false, available };
}
