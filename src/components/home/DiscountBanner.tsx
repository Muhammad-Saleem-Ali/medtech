import Link from "next/link";
import { ArrowRight, BadgePercent, Gift } from "lucide-react";
import type { CatalogProduct } from "@/data/products";
import { firstOrderPromoCode, formatMoney } from "@/lib/shop/model";
import { CatalogImage } from "@/components/ui/CatalogImage";

export function DiscountBanner({ products }: { products: CatalogProduct[] }) {
  const offers = products.flatMap((product) => {
    const prices = product.hasVariants ? product.variants : [product];
    return prices.flatMap((variant) => {
      const { unitCents, regularCents } = variant;
      if (!unitCents || !regularCents || unitCents >= regularCents) return [];
      const percent = Math.round((1 - unitCents / regularCents) * 100);
      return percent > 0 ? [{ product, percent, unitCents, regularCents, image: variant.images[0] ?? product.images[0] }] : [];
    });
  });
  const offer = offers.sort((a, b) => b.percent - a.percent)[0];
  const spotlight = offer?.product ?? products.find((product) => product.promotional) ?? products[0];
  const image = offer?.image ?? spotlight?.images[0];

  return (
    <section className="landing-discount" aria-label="Offers and product savings">
      <article className="landing-offer-card landing-offer-card--welcome">
        <div className="landing-offer-copy">
          <span className="landing-offer-eyebrow">Exclusive first-order offer</span>
          <h2>Get 15% off</h2>
          <p>On the products in your first order. Enter this code at checkout:</p>
          <div className="landing-offer-code"><span>Use code</span><strong>{firstOrderPromoCode}</strong></div>
          <Link href="/products" className="landing-offer-action">Shop products <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="landing-offer-art landing-offer-art--gift" aria-hidden="true"><Gift size={100} strokeWidth={1.25} /></div>
      </article>

      <article className="landing-offer-card landing-offer-card--product">
        <div className="landing-offer-copy">
          <span className="landing-offer-eyebrow">{offer ? "Product discount" : "Featured product"}</span>
          <h2>{offer ? `${offer.percent}% off` : "Explore our picks"}</h2>
          <p>{spotlight?.name ?? "Browse practical supplies for your veterinary team."}</p>
          {offer && <div className="landing-offer-prices"><strong>{formatMoney(offer.unitCents)}</strong><s>{formatMoney(offer.regularCents)}</s></div>}
          <Link href={spotlight ? `/products/${spotlight.slug}` : "/products"} className="landing-offer-action">
            {offer ? "View offer" : "View product"} <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-offer-art landing-offer-art--product" aria-hidden="true">
          <CatalogImage src={image} alt="" fill sizes="(max-width: 850px) 40vw, 280px" fallbackIcon={<BadgePercent size={90} strokeWidth={1.25} aria-hidden="true" />} />
        </div>
      </article>
    </section>
  );
}
