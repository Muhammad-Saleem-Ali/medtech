import Image from "next/image";
import { CircleCheck, ClipboardList, Headset, Layers3, ShieldCheck } from "lucide-react";

const promises = [
  { icon: ClipboardList, label: "Clear product info" },
  { icon: ShieldCheck, label: "Clinic essentials" },
  { icon: Layers3, label: "Reusable options" },
  { icon: Headset, label: "Product support" },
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

export function WhyChooseUs() {
  return (
    <section className="shell why-section" aria-labelledby="why-vetora-title">
      <div className="why-copy">
        <h2 id="why-vetora-title">Why choose Vetora?</h2>
        <p>Practical veterinary supplies, clearly presented so your team can choose with confidence.</p>
      </div>
      <ul className="why-points">
        <li><CircleCheck size={21} aria-hidden="true" />Clear product information</li>
        <li><CircleCheck size={21} aria-hidden="true" />Essentials for daily practice</li>
        <li><CircleCheck size={21} aria-hidden="true" />Support with product questions</li>
      </ul>
      <div className="why-image"><Image src="/images/hero.webp" alt="Veterinary professional caring for a dog" fill sizes="(max-width: 760px) 100vw, 30vw" /></div>
    </section>
  );
}
