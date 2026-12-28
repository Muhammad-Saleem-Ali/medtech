import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardList, Headset, Layers3, ShieldCheck } from "lucide-react";
import type { CatalogCategory } from "@/data/categories";
import type { CatalogProduct } from "@/data/products";
import { formatMoney } from "@/lib/shop/model";
import { LandingCategorySlider } from "./LandingCategorySlider";
import { CatalogImage } from "@/components/ui/CatalogImage";

const highlights = [
  { icon: ClipboardList, title: "Clear product details", text: "Choose with confidence" },
  { icon: ShieldCheck, title: "Everyday protection", text: "Supplies for daily care" },
  { icon: Layers3, title: "Practical options", text: "Find the right fit" },
  { icon: Headset, title: "Personal support", text: "Help when you need it" },
];

export function LandingHighlights() {
  return (
    <div className="landing-highlights" aria-label="Why shop with Vetora">
      {highlights.map(({ icon: Icon, title, text }) => (
        <div className="landing-highlight" key={title}>
          <Icon size={27} strokeWidth={1.55} aria-hidden="true" />
          <span><strong>{title}</strong><small>{text}</small></span>
        </div>
      ))}
    </div>
  );
}

export function LandingCategories({ categories }: { categories: CatalogCategory[] }) {
  if (!categories.length) return null;

  return (
    <section className="landing-categories" id="categories" aria-labelledby="landing-categories-title">
      <div className="landing-section-label"><span />Shop by category<span /></div>
      <h2 id="landing-categories-title">Find what your practice needs</h2>
      <LandingCategorySlider categories={categories.map(({ id, name, image }) => ({ id, name, image }))} />
    </section>
  );
}

function LandingProductCard({ product }: { product: CatalogProduct }) {
  const href = `/products/${product.slug}`;
  const variantPrices = product.variants.flatMap((variant) => variant.unitCents && variant.unitCents > 0 ? [variant.unitCents] : []);
  const price = product.unitCents ?? (variantPrices.length ? Math.min(...variantPrices) : null);
  const maximum = variantPrices.length ? Math.max(...variantPrices) : null;

  return (
    <article className="landing-product-card">
      <Link href={href} className="landing-product-image" aria-label={`View ${product.name}`}>
        <span className="landing-product-badge">{product.categoryName}</span>
        <CatalogImage src={product.images[0]} alt={product.name} fill sizes="(max-width: 600px) 45vw, (max-width: 1000px) 25vw, 260px" />
      </Link>
      <div className="landing-product-copy">
        <Link href={href} className="landing-product-name">{product.name}</Link>
        <span className="landing-product-meta">{product.sku ? `SKU ${product.sku}` : "Explore product details"}</span>
        <span className="landing-product-price">{price != null
          ? `${formatMoney(price)}${product.hasVariants && maximum !== null && maximum > price ? ` – ${formatMoney(maximum)}` : ""}`
          : "Price on request"}</span>
        <Link href={href} className="landing-product-action">View details <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}

export function LandingProducts({ products }: { products: CatalogProduct[] }) {
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const visible = featured.length ? featured : products.slice(0, 4);

  return (
    <section className="landing-products" aria-labelledby="landing-products-title">
      <div className="landing-products-heading">
        <div>
          <div className="landing-section-label">Selected for your team</div>
          <h2 id="landing-products-title">Featured products</h2>
        </div>
        <Link href="/products" className="landing-view-all">View all <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
      {visible.length ? <div className="landing-product-grid">{visible.map((product) => <LandingProductCard product={product} key={product.slug} />)}</div> : (
        <div className="landing-products-empty">Our selection is being updated. <Link href="/products">Browse all products <ArrowRight size={15} aria-hidden="true" /></Link></div>
      )}
    </section>
  );
}

export function LandingPromotion() {
  return (
    <section className="landing-promotion" aria-labelledby="landing-promotion-title">
      <div className="landing-promotion-image" role="img" aria-label="Veterinary wipes, exam gloves, pack wrap, and patient mat">
        {[
          { src: "/images/categories/wipes.webp", name: "Wipes" },
          { src: "/images/categories/gloves.webp", name: "Gloves" },
          { src: "/images/products/24x24-barrier-pack-wrap.webp", name: "Pack wraps" },
          { src: "/images/categories/vet-mats.webp", name: "Vet mats" },
        ].map(({ src, name }) => (
          <span className="landing-promotion-tile" key={name}>
            <Image src={src} alt="" fill sizes="(max-width: 600px) 23vw, 11vw" />
            <span>{name}</span>
          </span>
        ))}
      </div>
      <div className="landing-promotion-copy">
        <span>SUPPLIES FOR EVERYDAY CARE</span>
        <h2 id="landing-promotion-title">Everything your team needs, all in one place.</h2>
        <p>Explore practical products for treatment, hygiene, and the daily rhythm of your practice.</p>
        <Link href="/products" className="landing-promotion-button">Explore the catalog <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

