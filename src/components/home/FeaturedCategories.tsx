import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homeCategories, homeCategoryHref } from "@/data/homeCategories";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FeaturedCategories() {
  return (
    <section className="section shell home-categories" id="categories">
      <SectionHeading title="Shop by Category" centered />
      <div className="category-grid">
        {homeCategories.map(({ id, name, image, imageAlt }) => (
          <Link key={id} href={homeCategoryHref(id)} className={`category-card ${id === "surgical-gowns" ? "category-card--gowns" : ""}`}>
            <span className="category-card-media"><Image src={image} alt={imageAlt} fill sizes="(max-width: 540px) 50vw, (max-width: 1050px) 33vw, 20vw" /></span>
            <span className="category-card-name"><span className="category-card-title">{name}</span><span className="category-card-arrow"><ArrowRight size={18} aria-hidden="true" /></span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
