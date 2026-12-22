import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { categoryHref, type CatalogCategory } from "@/data/categories";
import { links, site } from "@/lib/site";
import { Brand } from "./Brand";

export function Footer({ categories }: { categories: CatalogCategory[] }) {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand inverse />
            <p>Surgical instruments and operating room essentials for veterinary professionals.</p>
          </div>
          <div>
            <h2>Explore</h2>
            {links.map(({ href, label }) => <Link href={href} key={href}>{label}</Link>)}
          </div>
          <div>
            <h2>Product categories</h2>
            {categories.map(({ id, name }) => <Link href={categoryHref(id)} key={id}>{name}</Link>)}
          </div>
          <div>
            <h2>Get in touch</h2>
            <Link href="/contact"><Mail size={16} aria-hidden="true" /> Send an inquiry <ArrowUpRight size={13} aria-hidden="true" /></Link>
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            {site.phone && <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}><Phone size={16} aria-hidden="true" />{site.phone}</a>}
            {site.address && <p className="footer-address"><MapPin size={16} aria-hidden="true" />{site.address}</p>}
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Vetora Surgical</span><span>Veterinary surgical supplies</span></div>
      </div>
    </footer>
  );
}
