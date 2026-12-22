import { ClipboardCheck, Crosshair, Headset, Recycle, ShieldCheck, Stethoscope } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const promises = [
  { icon: ShieldCheck, label: "Documented materials" },
  { icon: Crosshair, label: "Veterinary-focused selection" },
  { icon: Recycle, label: "Reusable alternatives" },
  { icon: Headset, label: "Product inquiry support" },
];

export function TrustStrip() {
  return (
    <div className="trust-strip">
      <ul className="shell trust-grid">
        {promises.map(({ icon: Icon, label }) => <li key={label}><Icon size={24} strokeWidth={1.75} aria-hidden="true" />{label}</li>)}
      </ul>
    </div>
  );
}

const reasons = [
  { icon: Stethoscope, title: "Selected for veterinary practice", description: "Compare individual instruments, procedure packs, and reusable supplies in one focused catalog." },
  { icon: ClipboardCheck, title: "Specifications you can compare", description: "See dimensions, materials, and available variants alongside the supplier’s product information." },
  { icon: Headset, title: "Help with product selection", description: "Ask about a particular instrument, available sizes, or how to equip a new procedure room." },
];

export function WhyChooseUs() {
  return (
    <section className="section shell why-section">
      <SectionHeading label="Why Vetora Surgical" title="A catalog built around your practice" centered />
      <Reveal className="reason-grid">
        {reasons.map(({ icon: Icon, title, description }) => (
          <article className="reason-card" key={title}>
            <span className="category-icon"><Icon size={26} strokeWidth={1.75} aria-hidden="true" /></span>
            <h3>{title}</h3><p>{description}</p>
          </article>
        ))}
      </Reveal>
    </section>
  );
}
