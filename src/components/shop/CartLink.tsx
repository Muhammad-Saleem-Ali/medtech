"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { useCart } from "./CartProvider";

export function CartLink({ onClick }: { onClick?: () => void }) {
  const { count } = useCart();

  return (
    <Link href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} className="icon-button header-cart" onClick={onClick}>
      <LinkFeedback><ShoppingCart size={21} aria-hidden="true" /></LinkFeedback>
      {!!count && <span className="cart-count" aria-hidden="true">{count}</span>}
    </Link>
  );
}
