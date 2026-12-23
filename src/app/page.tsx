import { FeaturedCategories } from "@/components/home/FeaturedCategories";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { HomeFAQ, ShopByApplication } from "@/components/home/HomeExtras";
import { TrustStrip, WhyChooseUs } from "@/components/home/WhyChooseUs";
import { getCatalog } from "@/lib/catalog";
import { visibleCatalogCategories } from "@/data/homeCategories";

export default async function Home() {
  const { categories } = await getCatalog();
  return (
    <>
      <Hero />
      <FeaturedCategories categories={visibleCatalogCategories(categories)} />
      <TrustStrip />
      <FeaturedProducts />
      <WhyChooseUs />
      <ShopByApplication />
      <HomeFAQ />
    </>
  );
}
