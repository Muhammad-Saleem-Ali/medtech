import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/products/ProductGrid";
import { getCatalog } from "@/lib/catalog";

export async function FeaturedProducts() {
  const { products } = await getCatalog();
  const featured = products.filter((product) => product.featured);
  if (!featured.length) return null;
  return (
    <section className="section featured-products">
      <div className="shell">
        <SectionHeading label="Catalog highlights" title="Featured products" description="Start with a selection of surgical, dental, and operating room essentials."
          action={<Link href="/products" className="text-link">Browse the catalog <ArrowRight size={17} aria-hidden="true" /></Link>} />
        <ProductGrid products={featured} />
      </div>
    </section>
  );
}
