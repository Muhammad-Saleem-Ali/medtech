import Link from "next/link";

export function Brand({ inverse = false, onClick }: { inverse?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={`brand ${inverse ? "brand--inverse" : ""}`} aria-label="Vetora home">
      <span className="brand-mark"><svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
        <ellipse cx="11" cy="17" rx="3.2" ry="4.5" transform="rotate(-25 11 17)" />
        <ellipse cx="20" cy="11" rx="3.2" ry="4.5" transform="rotate(-10 20 11)" />
        <ellipse cx="29" cy="11" rx="3.2" ry="4.5" transform="rotate(10 29 11)" />
        <ellipse cx="38" cy="17" rx="3.2" ry="4.5" transform="rotate(25 38 17)" />
        <path d="M24 20c-4 0-6 3.1-8.7 6.2-2 2.3-4.7 4.2-4.7 7.2 0 3.1 2.5 5.1 5.6 5.1 2.7 0 5.3-1.7 7.8-1.7s5.1 1.7 7.8 1.7c3.1 0 5.6-2 5.6-5.1 0-3-2.7-4.9-4.7-7.2C30 23.1 28 20 24 20Z" />
      </svg></span>
      <span className="brand-name"><strong>Vetora</strong><span>VET SUPPLIES</span></span>
    </Link>
  );
}
