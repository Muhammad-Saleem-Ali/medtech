import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Returns Enquiries",
  description: "Contact Vetora about an item you would like to return or an issue with your order.",
};

export default function ReturnsEnquiriesPage() {
  return <>
    <PageIntro name="Returns enquiries" title="Returns enquiries"
      description="Help with an item you would like to return or an issue with your order." />
    <section className="section shell contact-layout">
      <article className="shop-panel support-copy">
        <h2>Requesting a return</h2>
        <p>If an item arrives damaged, differs from your order, or you would like to ask about returning it, please contact us before sending it back.</p>
        <h2>What to include</h2>
        <p>Share your order number, the item name, and a short description of the issue. Our team will review your request and explain the next steps.</p>
      </article>
      <aside className="contact-info support-aside">
        <h2>Need help?</h2>
        <p>Send us your return question through our contact page.</p>
        <ButtonLink href="/contact" arrow>Contact us</ButtonLink>
      </aside>
    </section>
  </>;
}
