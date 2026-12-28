"use client";

import { useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CatalogProduct } from "@/data/products";
import { ExpandableDescription } from "./ExpandableDescription";

export function ProductInformation({ product, description }: { product: CatalogProduct; description: string }) {
  const sections = [
    { id: "product-description", label: "Description", visible: !!description },
    { id: "product-specifications", label: "Additional information", visible: !!product.specifications.length },
    { id: "product-resources", label: "Videos and documents", visible: !!(product.videoLinks.length || product.documentLinks.length) },
  ].filter(({ visible }) => visible);
  const [selected, setSelected] = useState(sections[0]?.id ?? "");

  if (!sections.length) return null;
  const active = sections.some(({ id }) => id === selected) ? selected : sections[0].id;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % sections.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + sections.length) % sections.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = sections.length - 1;
    else return;

    event.preventDefault();
    setSelected(sections[next].id);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div className="product-information">
      <nav className="product-information-nav" role="tablist" aria-label="Product information">
        {sections.map(({ id, label }, index) => (
          <button key={id} id={`${id}-tab`} type="button" role="tab" aria-controls={id}
            aria-selected={active === id} tabIndex={active === id ? 0 : -1}
            onClick={() => setSelected(id)} onKeyDown={(event) => handleTabKeyDown(event, index)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="product-information-content">
        {sections.map(({ id }) => (
          <section className="product-information-panel" id={id} role="tabpanel" aria-labelledby={`${id}-tab`}
            tabIndex={0} hidden={active !== id} key={id}>
            {active === id && id === "product-description" && <>
              <h2>Description</h2>
              <ExpandableDescription key={description} description={description} />
            </>}
            {active === id && id === "product-specifications" && <>
              <h2>Additional information</h2>
              <dl className="product-information-specs">{product.specifications.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}</dl>
            </>}
            {active === id && id === "product-resources" && <>
              <h2>Videos and documents</h2>
              <ul className="product-resources">{[
                ...product.videoLinks.map((url, i) => ({ url, label: `Product video ${i + 1}` })),
                ...product.documentLinks.map((url, i) => ({ url, label: `Product document ${i + 1}` })),
              ].map(({ url, label }) => <li key={label}>
                <a href={url} className="text-link" target="_blank" rel="noreferrer">{label} <ArrowUpRight size={16} aria-hidden="true" /></a>
              </li>)}</ul>
            </>}
          </section>
        ))}
      </div>
    </div>
  );
}
