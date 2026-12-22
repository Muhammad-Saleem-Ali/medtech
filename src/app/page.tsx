import { FeaturedCategories } from "@/components/home/FeaturedCategories";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { AboutFeature, ContactCTA, InstrumentFeature, QualityFeature, ReuseBanner } from "@/components/home/HomeStories";
import { TrustStrip, WhyChooseUs } from "@/components/home/WhyChooseUs";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <FeaturedCategories />
      <FeaturedProducts />
      <WhyChooseUs />
      <InstrumentFeature />
      <QualityFeature />
      <ReuseBanner />
      <AboutFeature />
      <ContactCTA />
    </>
  );
}
