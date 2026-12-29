import type { Metadata } from "next";
import { TermsContent } from "@/components/legal/TermsContent";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Read the terms for ordering veterinary supplies from Vetora.",
};

export default function TermsPage() {
  return <>
    <PageIntro name="Terms and Conditions" title="Terms and Conditions"
      description="Information about orders, payment, shipping, and returns." />
    <section className="section shell">
      <div className="shop-panel terms-page"><TermsContent /></div>
    </section>
  </>;
}
