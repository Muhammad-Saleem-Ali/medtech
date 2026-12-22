import Image from "next/image";
import { ArrowRight, CircleCheck, Layers3, MessageSquareText, ShieldCheck } from "lucide-react";
import { categoryHref } from "@/data/categories";
import { ButtonLink } from "@/components/ui/Button";

export function InstrumentFeature() {
  return (
    <section className="shell feature-wrap">
      <div className="instrument-feature">
        <div className="feature-copy">
          <p className="eyebrow">Surgical instrumentation</p>
          <h2>Precision in the palm of your hand.</h2>
          <p>Compare German stainless steel scissors, forceps, retractors, and needle holders by instrument type and configuration.</p>
          <ButtonLink href={categoryHref("surgical-instruments")} variant="white" arrow>Explore Instruments</ButtonLink>
        </div>
        <div className="feature-image">
          <Image src="/images/instrument-workbench.webp" alt="Stainless steel surgical instruments arranged on a navy drape" fill sizes="(max-width: 760px) 92vw, 55vw" />
        </div>
      </div>
    </section>
  );
}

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
        <li><ShieldCheck size={24} aria-hidden="true" /><div><strong>Materials and construction</strong><p>From German stainless steel to reusable barrier fabrics.</p></div></li>
        <li><Layers3 size={24} aria-hidden="true" /><div><strong>Clear product specifications</strong><p>Compare dimensions, design variants and set contents.</p></div></li>
        <li><CircleCheck size={24} aria-hidden="true" /><div><strong>Supplier information</strong><p>Every product page includes a link to the original listing.</p></div></li>
      </ul>
    </section>
  );
}

export function ReuseBanner() {
  return (
    <section className="reuse-banner">
      <div className="shell reuse-inner">
        <div><p className="eyebrow">Reusable OR supplies</p><h2>Give your instrument packs another turn.</h2><p>Explore fluid-repellent, two-ply barrier wraps in the reusable collection.</p></div>
        <ButtonLink href={categoryHref("pack-wraps")} arrow>Explore Pack Wraps</ButtonLink>
      </div>
    </section>
  );
}

export function AboutFeature() {
  return (
    <section className="section shell about-feature">
      <div className="about-image">
        <Image src="/images/veterinary-team.webp" alt="Two veterinary professionals reviewing an instrument tray together" fill sizes="(max-width: 760px) 92vw, 50vw" />
      </div>
      <div className="about-copy">
        <p className="eyebrow">About Vetora</p>
        <h2>Focused on the tools veterinary teams reach for.</h2>
        <p>Vetora Surgical brings specialized instruments and everyday operating room essentials into one catalog for veterinary clinics and animal hospitals.</p>
        <ButtonLink href="/about" variant="outline" arrow>About Us</ButtonLink>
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
          <div><h2>Equipping your practice?</h2><p>Talk to us about products, variants, or a clinic-wide inquiry.</p></div>
        </div>
        <ButtonLink href="/contact" variant="white">Contact Us <ArrowRight size={17} aria-hidden="true" /></ButtonLink>
      </div>
    </section>
  );
}
