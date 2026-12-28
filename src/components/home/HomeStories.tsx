import Image from "next/image";
import { ArrowRight, CircleCheck, Layers3, MessageSquareText, ShieldCheck } from "lucide-react";
import { categoryHref } from "@/data/categories";
import { ButtonLink } from "@/components/ui/Button";

export function QualityFeature() {
  return (
    <section className="section shell quality-feature">
      <div>
        <p className="eyebrow">Quality &amp; reliability</p>
        <h2>Compare the details that matter.</h2>
        <p>Find materials, sizes, and reusability information at the product level, so your team can assess what fits its workflow.</p>
        <ButtonLink href="/quality" variant="outline" arrow>Our Quality Approach</ButtonLink>
      </div>
      <ul className="quality-points">
        <li><ShieldCheck size={24} aria-hidden="true" /><div><strong>Materials and construction</strong><p>Compare absorbent textiles, protective fabrics, and other product materials.</p></div></li>
        <li><Layers3 size={24} aria-hidden="true" /><div><strong>Clear product specifications</strong><p>Compare dimensions, design variants and set contents.</p></div></li>
        <li><CircleCheck size={24} aria-hidden="true" /><div><strong>Product resources</strong><p>Find product photos, videos and documents where available.</p></div></li>
      </ul>
    </section>
  );
}

export function ReuseBanner() {
  return (
    <section className="reuse-banner">
      <div className="shell reuse-inner">
        <div><p className="eyebrow">Reusable supplies</p><h2>Make reusable supplies part of your routine.</h2><p>Explore fluid-repellent, two-ply barrier wraps in the reusable collection.</p></div>
        <ButtonLink href={categoryHref("pack-wraps")} arrow>Explore Pack Wraps</ButtonLink>
      </div>
    </section>
  );
}

export function AboutFeature() {
  return (
    <section className="section shell about-feature">
      <div className="about-image">
        <Image src="/images/hero.webp" alt="Veterinarian gently caring for a dog" fill sizes="(max-width: 760px) 92vw, 50vw" />
      </div>
      <div className="about-copy">
        <p className="eyebrow">About Vetora</p>
        <h2>Focused on the essentials veterinary teams reach for.</h2>
        <p>Vetora brings everyday supplies and care essentials into one catalog for veterinary clinics and animal hospitals.</p>
      </div>
    </section>
  );
}

export function ContactCTA() {
  return (
    <section className="contact-cta">
      <div className="shell contact-cta-inner">
        <div className="contact-cta-copy">
          <span className="contact-cta-icon"><MessageSquareText size={28} aria-hidden="true" /></span>
          <div>
            <p className="contact-cta-eyebrow">Here to help your team</p>
            <h2>Equipping your practice?</h2>
            <p>Tell us what your team needs. We can help with products, options, and larger orders.</p>
          </div>
        </div>
        <ButtonLink href="/contact">Contact Us <ArrowRight size={17} aria-hidden="true" /></ButtonLink>
      </div>
    </section>
  );
}
