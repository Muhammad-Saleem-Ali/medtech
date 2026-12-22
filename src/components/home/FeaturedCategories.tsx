import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { categoryHref, categoryIcon } from "@/data/categories";
import { getCatalog } from "@/lib/catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export async function FeaturedCategories() {
  const { categories } = await getCatalog();
  return (
    <section className="section shell home-categories" id="categories">
      <SectionHeading label="Find what you need" title="Explore product categories" description="The essentials for your practice, organized by collection."
        action={<Link className="text-link" href="/products">View all products <ArrowRight size={17} aria-hidden="true" /></Link>} />
      <Reveal className="category-grid">
        {categories.slice(0, 6).map(({ id, name }) => {
          const Icon = categoryIcon(id);
          return (
            <Link key={id} href={categoryHref(id)} className="category-card">
              <span className="category-icon"><Icon size={25} strokeWidth={1.7} aria-hidden="true" /></span>
              <span>{name}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          );
        })}
      </Reveal>
    </section>
  );
}
