"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import type { CatalogCategory } from "@/data/categories";

export function ProductFilters({ categories, category, query, focusSearch, onCategory, onQuery }: {
  categories: CatalogCategory[];
  category: string;
  query: string;
  focusSearch: boolean;
  onCategory: (value: string) => void;
  onQuery: (value: string) => void;
}) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch]);

  return (
    <div className="catalog-filters">
      <div className="catalog-toolbar">
        <h2>{categories.find(({ id }) => id === category)?.name ?? (category ? "Category products" : "All products")}</h2>
        <div role="search" className="search-field">
          <Search size={20} aria-hidden="true" />
          <label htmlFor="catalog-search" className="sr-only">Search products</label>
          <input ref={searchRef} id="catalog-search" type="search" placeholder="Search products…" value={query} maxLength={100}
            onChange={(event) => onQuery(event.target.value)} />
          {query && <button className="icon-button" type="button" aria-label="Clear search" onClick={() => { onQuery(""); searchRef.current?.focus(); }}><X size={17} aria-hidden="true" /></button>}
        </div>
      </div>
      <div className="filter-list" role="group" aria-label="Filter products by category">
        <button type="button" className="filter-button" aria-pressed={!category} onClick={() => onCategory("")}>All categories</button>
        {categories.map(({ id, name }) => <button type="button" className="filter-button" key={id}
          aria-pressed={category === id} onClick={() => onCategory(id)}>{name}</button>)}
      </div>
    </div>
  );
}
