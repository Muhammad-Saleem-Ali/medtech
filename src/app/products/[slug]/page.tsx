import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductDetails } from "@/components/products/ProductDetails";
import { LandingHighlights } from "@/components/home/LandingSections";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { relatedProducts } from "@/data/products";
import { getCatalog, getProductImageFingerprints } from "@/lib/catalog";
import { getAuthSettings } from "@/lib/shop/config";
import { getShopSession } from "@/lib/shop/session";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, { products }] = await Promise.all([params, getCatalog()]);
  const product = products.find((item) => item.slug === slug);
  if (!product) return {};
  const title = product.metaTitle || product.name;
  const description = product.metaDescription || product.summary;

  return {
    title: product.metaTitle ? { absolute: title } : title,
    description,
    keywords: product.metaKeywords,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      ...(site.url && product.images[0] ? { images: [{ url: product.images[0], alt: product.name }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const [{ slug }, { products }, session] = await Promise.all([params, getCatalog(), getShopSession()]);
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const related = relatedProducts(product, products);
  const imageFingerprints = await getProductImageFingerprints(product);

  return (
    <div className="shell product-page">
      <Breadcrumbs items={[{ name: "Products", href: "/products" }, { name: product.name }]} />
      <ProductDetails product={product} imageFingerprints={imageFingerprints} signedIn={!!session} accountsAvailable={getAuthSettings().available} />
      {related.length > 0 && <section className="section related-products">
        <SectionHeading title="Related products" />
        <ProductGrid products={related} showCategoryAndSummary={false} />
      </section>}
      <LandingHighlights />
    </div>
  );
}
