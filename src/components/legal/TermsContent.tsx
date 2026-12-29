import Link from "next/link";

export function TermsContent({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return <div className="terms-content">
    <p>These terms explain how Vetora handles orders placed through this site. Please review them before checkout.</p>
    <section>
      <Heading>Products and prices</Heading>
      <p>Check product sizes, quantities, and specifications before ordering. Product information is based on available supplier details. Prices, shipping charges, and any tax are shown in USD at checkout.</p>
    </section>
    <section>
      <Heading>Orders and payment</Heading>
      <p>Placing an order gives you an order reference. For payable orders, send a direct bank transfer using the details on your order confirmation page and include that reference. We prepare the order after the funds clear.</p>
    </section>
    <section>
      <Heading>Shipping</Heading>
      <p>Available destinations and shipping charges appear at checkout. Delivery timing may vary by location and product availability. Please contact us if you need more information before ordering.</p>
    </section>
    <section>
      <Heading>Returns and order issues</Heading>
      <p>Contact us before sending an item back. Share your order reference, the item, and the issue. We will review your request and explain the next steps, subject to applicable consumer rights.</p>
    </section>
    <section>
      <Heading>Your information</Heading>
      <p>We use your contact, billing, and shipping details to process your order and respond to enquiries. For questions about these terms, <Link href="/contact" className="text-link">contact us</Link>.</p>
    </section>
  </div>;
}
