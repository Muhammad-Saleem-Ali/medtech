import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCatalog } from "@/lib/catalog";

export async function FeaturedProducts() {
  const { products } = await getCatalog();
  const featured = products.filter((product) => product.featured).slice(0, 5);
  return (
    <section className="section featured-products">
      <div className="shell">
        <SectionHeading title="Featured Products" centered />
        {featured.length ? <ProductGrid products={featured} className="featured-product-grid" /> : (
          <div className="featured-empty">
            <p>Our featured selection is being updated. Explore the full catalog in the meantime.</p>
            <Link className="button button--outline" href="/products">Shop all products <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        )}
        <div className="featured-more"><Link href="/products" className="text-link">Browse all products <ArrowRight size={17} aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}
