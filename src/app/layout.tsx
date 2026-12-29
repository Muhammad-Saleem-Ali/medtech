import type { Metadata } from "next";
import { cookies } from "next/headers";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "./globals.css";
import "./home.css";
import "./site-sizing.css";
import "./blog.css";
import "./hot-selling.css";
import "./product-detail.css";
import "./spacing.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { site } from "@/lib/site";
import { CartProvider } from "@/components/shop/CartProvider";
import { cartCookie, cartIdFromCookie, readCart } from "@/lib/shop/cart";
import { getCatalog } from "@/lib/catalog";
import { getShopPricing } from "@/lib/shop/config";
import { visibleCatalogCategories } from "@/data/homeCategories";

export const metadata: Metadata = {
  ...(site.url ? { metadataBase: new URL(site.url) } : {}),
  title: { default: "Vetora | Veterinary Supplies", template: "%s | Vetora" },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, description: site.description },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const cartId = cartIdFromCookie(cookieStore.get(cartCookie)?.value);
  const [{ categories, saleProducts }, initialCart] = await Promise.all([
    getCatalog(),
    cartId && process.env.DATABASE_URL
      ? readCart(cartId).then((lines) => ({ lines, failed: false })).catch(() => ({ lines: [], failed: true }))
      : Promise.resolve({ lines: [], failed: false }),
  ]);
  const visibleCategories = visibleCatalogCategories(categories);
  return (
    <html lang="en">
      <body>
        <CartProvider pricing={getShopPricing(saleProducts)} enabled={!!process.env.DATABASE_URL}
          initialLines={initialCart.lines} initialLoadFailed={initialCart.failed}>
          <Header categories={visibleCategories} />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer categories={visibleCategories} />
        </CartProvider>
      </body>
    </html>
  );
}
