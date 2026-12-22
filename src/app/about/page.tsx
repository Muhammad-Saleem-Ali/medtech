import type { Metadata } from "next";
import Image from "next/image";
import { Compass, HandHeart, ShieldCheck } from "lucide-react";
import { AboutFeature, ContactCTA } from "@/components/home/HomeStories";
import { ButtonLink } from "@/components/ui/Button";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "About Us",
  description: "Get to know Vetora Surgical and our focus on veterinary instrumentation, reusable supplies, and clear product information.",
};

const commitments = [
  { icon: HandHeart, title: "Our mission", copy: "Help veterinary teams identify and compare the instruments and supplies they need for day-to-day animal care." },
  { icon: Compass, title: "Our vision", copy: "Make it easier for practices to source durable instruments and evaluate reusable supplies for their operating rooms." },
  { icon: ShieldCheck, title: "Our quality commitment", copy: "Describe each product in practical terms and make the supplier information available for verification." },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro name="About Us" title="About Vetora Surgical" description="Veterinary instrumentation and operating room supplies, organized around the way practices work." />
      <AboutFeature />
      <section className="section soft-section">
        <div className="shell reason-grid">
          {commitments.map(({ icon: Icon, title, copy }) => (
            <article key={title} className="reason-card">
              <span className="category-icon"><Icon size={25} aria-hidden="true" /></span>
              <h2>{title}</h2><p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section shell about-feature">
        <div className="about-copy">
          <p className="eyebrow">Our catalog focus</p>
          <h2>Products chosen around clinical workflows.</h2>
          <p>The catalog covers instrument selection, procedure preparation, and sterile processing. Product pages make it easier to compare a single instrument with a complete set and to identify reusable textile options.</p>
          <ButtonLink href="/quality" variant="outline" arrow>Our Quality Approach</ButtonLink>
        </div>
        <div className="about-image">
          <Image src="/images/instrument-workbench.webp" alt="Surgical instruments laid out for review" fill sizes="(max-width: 760px) 92vw, 50vw" />
        </div>
      </section>
      <ContactCTA />
    </>
  );
}
