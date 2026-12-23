import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { site } from "@/lib/site";
import { CartProvider } from "@/components/shop/CartProvider";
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
  const { categories, saleProducts } = await getCatalog();
  const visibleCategories = visibleCatalogCategories(categories);
  return (
    <html lang="en">
      <body>
        <CartProvider pricing={getShopPricing(saleProducts)} enabled={!!process.env.DATABASE_URL}>
          <Header categories={visibleCategories} />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer categories={visibleCategories} />
        </CartProvider>
      </body>
    </html>
  );
}
