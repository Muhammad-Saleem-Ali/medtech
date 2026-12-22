import type { Metadata } from "next";
import { Layers3, ListChecks, ShieldCheck } from "lucide-react";
import { ContactCTA, InstrumentFeature } from "@/components/home/HomeStories";
import { PageIntro } from "@/components/ui/PageIntro";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Quality",
  description: "See how Vetora Surgical presents product materials, configurations, and reusable characteristics for veterinary teams.",
};

const focusAreas = [
  { icon: ShieldCheck, title: "Materials", copy: "Instrument listings identify the materials reported by the supplier, including German stainless steel and tungsten carbide where applicable." },
  { icon: ListChecks, title: "Configurations", copy: "Compare dimensions, instrument types, and set contents. Use the product specifications and SKUs to identify the variant you need." },
  { icon: Layers3, title: "Reusable supplies", copy: "Product pages identify reusable wraps, gowns, and drapes, with supplier-reported service life where available." },
];

export default function QualityPage() {
  return (
    <>
      <PageIntro name="Quality" title="Product quality and information" description="Review materials, configurations, and supplier specifications before choosing instruments or supplies for your practice." />
      <section className="section shell">
        <SectionHeading label="Our approach" title="What we document" />
        <div className="reason-grid">
          {focusAreas.map(({ icon: Icon, title, copy }) => (
            <article className="reason-card" key={title}>
              <span className="category-icon"><Icon size={26} aria-hidden="true" /></span>
              <h3>{title}</h3><p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <InstrumentFeature />
      <section className="section shell quality-questions">
        <SectionHeading title="Product questions" />
        <details><summary>Where can I check the exact dimensions or set contents?</summary><p>Open the specifications on the product page, then follow its supplier link for current options and documentation.</p></details>
        <details><summary>Where can I find care and reprocessing instructions?</summary><p>Refer to the current manufacturer instructions for the specific item. You can use the inquiry form to request help locating documentation.</p></details>
        <details><summary>Can I ask about equipment for an entire clinic?</summary><p>Yes. Use the contact form to share your product list or the categories you need, together with any size or quantity requirements.</p></details>
      </section>
      <ContactCTA />
    </>
  );
}
