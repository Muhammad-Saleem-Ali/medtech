import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, Plus } from "lucide-react";
import { homeCategoryHref } from "@/data/homeCategories";
import { SectionHeading } from "@/components/ui/SectionHeading";

const applications = [
  { label: "Examination", image: "/images/hero.webp", position: "32% center", href: homeCategoryHref("gloves") },
  { label: "Hygiene", image: "/images/categories/wipes.webp", position: "center", href: homeCategoryHref("wipes") },
  { label: "Patient Care", image: "/images/categories/vet-mats.webp", position: "center", href: homeCategoryHref("vet-mats") },
  { label: "Clinical Wear", image: "/images/products/barrier-surgeon-gown.webp", position: "center 42%", href: homeCategoryHref("surgical-gowns") },
] as const;

const questions = [
  { question: "Where can I find product specifications?", answer: "Open a product page to review its materials, dimensions, variants, and any available documents." },
  { question: "Can I ask about sizes or product options?", answer: "Yes. Send us an inquiry with the product name and the size or option you need." },
  { question: "Can I inquire about a larger order?", answer: "Yes. Use the contact form to share your product list and quantities so our team can help." },
  { question: "How can I contact the team?", answer: "Visit the Contact Us page for the inquiry form and the latest contact details." },
] as const;

export function ShopByApplication() {
  return (
    <section className="section shell home-applications">
      <SectionHeading title="Shop by Application" centered />
      <div className="application-grid">
        {applications.map(({ label, image, position, href }) => (
          <Link href={href} className="application-card" key={label}>
            <Image src={image} alt="" fill sizes="(max-width: 540px) 50vw, (max-width: 900px) 33vw, 25vw" style={{ objectPosition: position }} />
            <span>{label}<ArrowRight size={18} aria-hidden="true" /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomeFAQ() {
  return (
    <section className="section shell home-help" id="faq">
      <div className="home-faq">
        <span className="home-help-eyebrow">Helpful answers</span>
        <h2>Frequently asked questions</h2>
        <p className="home-faq-intro">Find the details you need before choosing supplies for your practice.</p>
        {questions.map(({ question, answer }, index) => (
          <details key={question}>
            <summary>
              <span className="home-faq-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="home-faq-question">{question}</span>
              <span className="home-faq-toggle"><Plus size={18} aria-hidden="true" /></span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <div className="home-contact-card">
        <div className="home-contact-icon"><Mail size={28} strokeWidth={1.7} aria-hidden="true" /></div>
        <span className="home-contact-eyebrow">Here to help</span>
        <h2>Need product guidance?</h2>
        <p>Tell us what your practice needs and we’ll help you find the right options.</p>
        <Link href="/contact" className="button button--white">Contact us <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
