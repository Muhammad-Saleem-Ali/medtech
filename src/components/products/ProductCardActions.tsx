import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { formatMoney } from "@/lib/shop/model";

export function ProductCardActions({ slug, unitCents, variantPrice, hasVariants }: {
  slug: string;
  unitCents: number | null;
  variantPrice: number | null;
  hasVariants: boolean;
}) {
  const price = unitCents ?? variantPrice;

  return (
    <div className="featured-product-bottom">
      {price != null && <span className="featured-product-price">{hasVariants ? "From " : ""}{formatMoney(price)}</span>}
      <Link href={`/products/${slug}`} className="featured-product-action">View details <LinkFeedback><ArrowRight size={17} aria-hidden="true" /></LinkFeedback></Link>
    </div>
  );
}
