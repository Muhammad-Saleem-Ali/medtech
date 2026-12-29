import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { homeCategoryHref } from "@/data/homeCategories";
import type { CatalogCategory } from "@/data/categories";
import { site } from "@/lib/site";
import { Brand } from "./Brand";

export function Footer({ categories }: { categories: CatalogCategory[] }) {
  return (
    <footer className="site-footer">
      <svg className="footer-wave" viewBox="0 0 1440 38" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 15C145 -6 273 3 385 18s223 22 356 4 242-9 375 5 229-3 324-10v21H0Z" fill="#a8d2f2" />
        <path d="M0 23c152-17 280-9 394 6s202 2 332-5 238-2 374 5 235-1 340-8v17H0Z" fill="#0b2357" />
      </svg>
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand inverse />
            <p>Veterinary essentials for cleaner, safer, and more efficient care.</p>
          </div>
          <div>
            <h2>Shop</h2>
            {categories.map(({ id, name }) => <Link href={homeCategoryHref(id)} key={id}>{name}</Link>)}
          </div>
          <div>
            <h2>Customer Support</h2>
            <Link href="/#faq">Help &amp; FAQs</Link>
            <Link href="/shipping-enquiries">Shipping enquiries</Link>
            <Link href="/returns-enquiries">Returns enquiries</Link>
            <Link href="/terms-and-conditions">Terms and Conditions</Link>
            <Link href="/contact">Contact us</Link>
          </div>
          <div>
            <h2>About</h2>
            <Link href="/about">About us</Link>
            <Link href="/quality">Our quality</Link>
            <Link href="/blog">Journal</Link>
            <Link href="/products">All products</Link>
          </div>
          <div>
            <h2>Get in touch</h2>
            <Link href="/contact"><Mail size={16} aria-hidden="true" /> Send an inquiry <ArrowRight size={13} aria-hidden="true" /></Link>
            {site.email && <a href={`mailto:${site.email}`}><Mail size={16} aria-hidden="true" />{site.email}</a>}
            {site.phone && <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}><Phone size={16} aria-hidden="true" />{site.phone}</a>}
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Vetora. All rights reserved.</span><span>Care essentials for veterinary teams.</span></div>
      </div>
    </footer>
  );
}
