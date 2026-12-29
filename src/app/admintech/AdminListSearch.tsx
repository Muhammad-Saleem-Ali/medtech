"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useRef, useState, useTransition } from "react";
import { Spinner } from "@/components/ui/LoadingStatus";

export function AdminListSearch({ action, label, placeholder, query, loadingLabel, children }: {
  action: string;
  label: string;
  placeholder: string;
  query: string;
  loadingLabel: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [isPending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requested = useRef(query);
  const searching = value.trim() !== query || isPending;

  useEffect(() => {
    if (requested.current === query) setValue(query);
  }, [query]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function search(term: string) {
    if (timer.current) clearTimeout(timer.current);
    const normalized = term.trim();
    if (normalized === requested.current) return;
    requested.current = normalized;
    startTransition(() => {
      router.replace(normalized ? `${action}?${new URLSearchParams({ q: normalized })}` : action, { scroll: false });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search(value);
  }

  return <>
    <form className="shop-panel admin-list-search" action={action} method="get" onSubmit={handleSubmit} role="search">
      <label htmlFor="admin-list-query">{label}</label>
      <div>
        <input id="admin-list-query" name="q" type="search" value={value} maxLength={120} placeholder={placeholder}
          onChange={(event) => {
            const next = event.target.value;
            setValue(next);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => search(next), 600);
          }} />
        <button className="button button--primary" type="submit">Search</button>
        {(value || query) && <button className="text-link admin-search-clear" type="button" onClick={() => { setValue(""); search(""); }}>Clear</button>}
      </div>
    </form>
    <div className="admin-search-results" aria-busy={searching}>
      {children}
      {searching && <div className="admin-search-overlay" role="status"><span className="admin-search-loader"><Spinner size={20} />{loadingLabel}</span></div>}
    </div>
  </>;
}
