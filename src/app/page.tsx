import { Hero } from "@/components/home/Hero";
import { HomeFAQ } from "@/components/home/HomeExtras";
import { HomeBlog } from "@/components/home/HomeBlog";
import { HotSellingProducts } from "@/components/home/HotSellingProducts";
import { DiscountBanner } from "@/components/home/DiscountBanner";
import { LandingCategories, LandingHighlights, LandingProducts, LandingPromotion } from "@/components/home/LandingSections";
import { getCatalog } from "@/lib/catalog";
import { getPublishedBlogPosts } from "@/lib/blog";
import { visibleCatalogCategories } from "@/data/homeCategories";

export default async function Home() {
  const [{ categories, products }, blogPosts] = await Promise.all([getCatalog(), getPublishedBlogPosts()]);
  return (
    <div className="home-landing">
      <Hero />
      <LandingHighlights />
      <LandingCategories categories={visibleCatalogCategories(categories)} />
      <HotSellingProducts products={products} />
      <DiscountBanner products={products} />
      <LandingProducts products={products} />
      <LandingPromotion />
      <HomeBlog posts={blogPosts} />
      <HomeFAQ />
    </div>
  );
}
