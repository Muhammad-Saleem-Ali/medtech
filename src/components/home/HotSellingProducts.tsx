import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CatalogProduct } from "@/data/products";
import { CatalogImage } from "@/components/ui/CatalogImage";

export function HotSellingProducts({ products }: { products: CatalogProduct[] }) {
  const selected = products.filter((product) => product.hotSelling).slice(0, 3);
  if (!selected.length) return null;

  return <section className="hot-selling-section" aria-labelledby="hot-selling-title">
    <div className="hot-selling-heading"><div><p className="eyebrow">Popular picks</p><h2 id="hot-selling-title">Hot selling products</h2></div>
      <Link href="/products" className="text-link">Explore all products <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
    <div className="hot-selling-grid">{selected.map((product) => <article className="hot-selling-card" key={product.slug}>
      <div className="hot-selling-photo"><CatalogImage src={product.images[0]} alt="" fill sizes="(max-width: 720px) 70vw, (max-width: 1080px) 40vw, 26vw" /></div>
      <div className="hot-selling-copy"><span className="hot-selling-kicker">{product.categoryName}</span>
        <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        <Link href={`/products/${product.slug}`} className="hot-selling-action" aria-label={`View details for ${product.name}`}>View details <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </article>)}</div>
  </section>;
}
