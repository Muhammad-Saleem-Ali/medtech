export const adminListPageSize = 16;
export const catalogPageSize = 16;

export function parsePage(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) ? Math.min(page, 10_000) : 1;
}

export function pageCount(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function paginationHref(pathname: string, page: number, options: { query?: string; category?: string; tab?: string; fragment?: string } = {}) {
  const params = new URLSearchParams();
  if (options.tab) params.set("tab", options.tab);
  if (options.category) params.set("category", options.category);
  if (options.query) params.set("q", options.query);
  if (page > 1) params.set("page", String(page));
  return `${pathname}${params.size ? `?${params}` : ""}${options.fragment ? `#${options.fragment}` : ""}`;
}
