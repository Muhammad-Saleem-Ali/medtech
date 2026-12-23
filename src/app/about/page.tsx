import type { Metadata } from "next";
import { Compass, HandHeart, ShieldCheck } from "lucide-react";
import { AboutFeature, ContactCTA } from "@/components/home/HomeStories";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "About Us",
  description: "Get to know Vetora and our focus on practical supplies for veterinary teams.",
};

const commitments = [
  { icon: HandHeart, title: "Our mission", copy: "Help veterinary teams find the everyday products they need for animal care in one organized catalog." },
  { icon: Compass, title: "Our vision", copy: "Make it easier for practices to compare supplies and choose options that fit their daily workflows." },
  { icon: ShieldCheck, title: "Our quality commitment", copy: "Describe each product in practical terms and make the supplier information available for verification." },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro name="About Us" title="About Vetora" description="Practical veterinary supplies, organized around the way practices work." />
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
      <ContactCTA />
    </>
  );
}
