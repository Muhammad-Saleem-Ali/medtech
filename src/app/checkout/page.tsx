import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { ButtonLink } from "@/components/ui/Button";
import { PageIntro } from "@/components/ui/PageIntro";
import { getCatalog } from "@/lib/catalog";
import { getSavedAddresses } from "@/lib/shop/addresses";
import { getShopPricing } from "@/lib/shop/config";
import { isFirstOrderEligible } from "@/lib/shop/orders";
import { privateMetadata } from "@/lib/shop/model";
import { requireShopSession } from "@/lib/shop/session";

export const metadata: Metadata = { title: "Checkout", ...privateMetadata };

export default async function CheckoutPage() {
  const { saleProducts } = await getCatalog();
  const pricing = getShopPricing(saleProducts);
  const session = pricing.available ? await requireShopSession("/checkout") : undefined;
  const [addresses, firstOrderEligible] = session
    ? await Promise.all([getSavedAddresses(session.user.id), isFirstOrderEligible(session.user.id)])
    : [{}, false] as const;

  return (
    <>
      <PageIntro name="Checkout" title="Checkout" description="Review your shipping and billing addresses, then place your order." />
      <div className="section shell shop-section">
        {session ? <CheckoutForm user={{ id: session.user.id, name: session.user.name, email: session.user.email }} pricing={pricing} addresses={addresses} firstOrderEligible={firstOrderEligible} /> : (
          <div className="empty-state shop-empty"><h2>Checkout is currently unavailable</h2>
            <ButtonLink href="/contact" arrow>Contact Us to Order</ButtonLink></div>
        )}
      </div>
    </>
  );
}
