import Link from "next/link";
import { Cross } from "lucide-react";

export function Brand({ inverse = false, onClick }: { inverse?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={`brand ${inverse ? "brand--inverse" : ""}`} aria-label="Vetora Surgical home">
      <span className="brand-mark"><Cross size={22} strokeWidth={2.5} aria-hidden="true" /></span>
      <span className="brand-name"><strong>Vetora</strong><span>SURGICAL</span></span>
    </Link>
  );
}
