"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { useCart } from "./CartProvider";

export function CartLink({ onClick }: { onClick?: () => void }) {
  const { lines } = useCart();
  const count = lines.reduce((total, line) => total + line.quantity, 0);

  return (
    <Link href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} className="icon-button header-cart" onClick={onClick}>
      <LinkFeedback><ShoppingCart size={21} aria-hidden="true" /></LinkFeedback>
      {!!count && <span className="cart-count" aria-hidden="true">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}
