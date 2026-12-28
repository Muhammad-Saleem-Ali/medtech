import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageIntro } from "@/components/ui/PageIntro";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send Vetora an inquiry about supplies and product options for your practice.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string | string[] }> }) {
  const { product } = await searchParams;
  const selectedProduct = typeof product === "string" ? (await getCatalog()).products.find(({ slug }) => slug === product) : undefined;
  return (
    <>
      <PageIntro name="Contact Us" title="Contact us" description="Get in touch about product specifications, availability, or supplies for your veterinary practice." />
      <div className="section shell contact-layout">
        <ContactForm key={selectedProduct?.slug} productName={selectedProduct?.name} />
        <aside className="contact-info" aria-label="Contact information">
          <h2>Vetora</h2>
          <div className="contact-info-row">
            <Mail size={22} aria-hidden="true" />
            <div><h3>Product inquiries</h3>{site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <p>Use the inquiry form for product and purchasing questions.</p>}</div>
          </div>
          {site.phone && (
            <div className="contact-info-row">
              <Phone size={22} aria-hidden="true" /><div><h3>Phone</h3><a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a></div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
