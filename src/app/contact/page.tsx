import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageIntro } from "@/components/ui/PageIntro";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send Vetora Surgical an inquiry about instruments, reusable supplies, and product options for your practice.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string | string[] }> }) {
  const { product } = await searchParams;
  const selectedProduct = typeof product === "string" ? (await getCatalog()).products.find(({ slug }) => slug === product) : undefined;
  const mapQuery = site.address ? encodeURIComponent(site.address) : undefined;

  return (
    <>
      <PageIntro name="Contact Us" title="Contact us" description="Get in touch about product specifications, availability, or supplies for your veterinary practice." />
      <div className="section shell contact-layout">
        <ContactForm key={selectedProduct?.slug} productName={selectedProduct?.name} />
        <aside className="contact-sidebar" aria-label="Contact information">
          <section className="contact-info">
            <h2>Vetora Surgical</h2>
            <div className="contact-info-row">
              <Mail size={22} aria-hidden="true" />
              <div><h3>Product inquiries</h3>{site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <p>Use the inquiry form for product and purchasing questions.</p>}</div>
            </div>
            {site.phone && (
              <div className="contact-info-row">
                <Phone size={22} aria-hidden="true" /><div><h3>Phone</h3><a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a></div>
              </div>
            )}
            <div className="contact-info-row">
              <MapPin size={22} aria-hidden="true" />
              <div><h3>Address</h3>{site.address ? <address>{site.address}</address> : <p>Address pending publication.</p>}</div>
            </div>
          </section>
          <section className="contact-map" aria-label="Office location map">
            {mapQuery ? (
              <>
                <iframe title="Vetora Surgical on Google Maps" src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer" />
                <a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={16} aria-hidden="true" /></a>
              </>
            ) : <div className="map-placeholder"><MapPin size={30} aria-hidden="true" /><span>Map location pending</span></div>}
          </section>
        </aside>
      </div>
    </>
  );
}
