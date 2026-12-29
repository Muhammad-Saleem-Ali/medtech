import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Shipping Enquiries",
  description: "Ask Vetora about delivery options or an order of veterinary supplies.",
};

export default function ShippingEnquiriesPage() {
  return <>
    <PageIntro name="Shipping enquiries" title="Shipping enquiries"
      description="Information and help with delivery of veterinary supplies to your practice." />
    <section className="section shell contact-layout">
      <article className="shop-panel support-copy">
        <h2>Shipping questions</h2>
        <p>Ask us about delivery options, shipping charges, or an order you have placed. Available destinations and shipping costs are shown at checkout when online ordering is available.</p>
        <h2>Already ordered?</h2>
        <p>Include your order number and delivery location when asking about your shipment so we can look into it.</p>
      </article>
      <aside className="contact-info support-aside">
        <h2>Need help?</h2>
        <p>Send us your shipping question and we’ll get back to you.</p>
        <ButtonLink href="/contact" arrow>Contact us</ButtonLink>
      </aside>
    </section>
  </>;
}
