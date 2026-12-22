import { formatMoney } from "@/lib/shop/model";

export function PriceDisplay({ unitCents, regularCents }: { unitCents: number; regularCents: number | null }) {
  if (!regularCents || regularCents <= unitCents) return null;
  const discount = Math.round((1 - unitCents / regularCents) * 100);
  return <p className="price-discount"><s>{formatMoney(regularCents)}</s> <span>{discount}% off</span></p>;
}
