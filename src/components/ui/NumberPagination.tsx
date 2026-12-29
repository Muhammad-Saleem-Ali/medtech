import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { paginationHref } from "@/lib/pagination";

export function NumberPagination({ pathname, page, pages, label, query, category, tab, fragment }: {
  pathname: string;
  page: number;
  pages: number;
  label: string;
  query?: string;
  category?: string;
  tab?: string;
  fragment?: string;
}) {
  if (pages <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const shown = new Set([1, pages]);
  for (let number = start; number <= Math.min(pages, start + 4); number++) shown.add(number);
  const numbers = [...shown].sort((a, b) => a - b);
  const href = (number: number) => paginationHref(pathname, number, { query, category, tab, fragment });

  return <nav className="number-pagination" aria-label={label}>
    <span className="sr-only">Page {page} of {pages}</span>
    {page > 1 ? <Link href={href(page - 1)} aria-label="Previous page"><ChevronLeft size={18} aria-hidden="true" /></Link>
      : <span className="number-pagination-disabled" aria-hidden="true"><ChevronLeft size={18} /></span>}
    {numbers.map((number, index) => <span className="number-pagination-item" key={number}>
      {index > 0 && number > numbers[index - 1] + 1 && <span className="number-pagination-gap" aria-hidden="true">…</span>}
      <Link href={href(number)} aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined}>{number}</Link>
    </span>)}
    {page < pages ? <Link href={href(page + 1)} aria-label="Next page"><ChevronRight size={18} aria-hidden="true" /></Link>
      : <span className="number-pagination-disabled" aria-hidden="true"><ChevronRight size={18} /></span>}
  </nav>;
}
