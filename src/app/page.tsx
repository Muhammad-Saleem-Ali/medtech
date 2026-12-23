import { FeaturedCategories } from "@/components/home/FeaturedCategories";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { HomeFAQ, ShopByApplication } from "@/components/home/HomeExtras";
import { TrustStrip, WhyChooseUs } from "@/components/home/WhyChooseUs";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedCategories />
      <TrustStrip />
      <FeaturedProducts />
      <WhyChooseUs />
      <ShopByApplication />
      <HomeFAQ />
    </>
  );
}
