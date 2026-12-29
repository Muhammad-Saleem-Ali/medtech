import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { CartPageContent } from "@/components/shop/CartPageContent";
import { privateMetadata } from "@/lib/shop/model";
import { requireShopSession } from "@/lib/shop/session";

export const metadata: Metadata = { title: "Cart", ...privateMetadata };

export default async function CartPage() {
  await requireShopSession("/cart");
  return (
    <>
      <PageIntro name="Cart" title="Your cart" description="Review the products and quantities before you check out." />
      <div className="section shell shop-section"><CartPageContent /></div>
    </>
  );
}
