import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { LinkFeedback } from "./LinkFeedback";

export function ButtonLink({
  href, children, variant = "primary", arrow = false, className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline" | "white";
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`button button--${variant} ${className}`}>
      {children}<LinkFeedback>{arrow && <ArrowRight size={17} aria-hidden="true" />}</LinkFeedback>
    </Link>
  );
}
