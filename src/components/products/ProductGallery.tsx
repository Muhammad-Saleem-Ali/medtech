"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useState } from "react";
import type { CatalogProduct } from "@/data/products";

export function ProductGallery({ product }: { product: CatalogProduct }) {
  const [selected, setSelected] = useState(0);
  const current = product.images[selected] ?? product.images[0];
  return (
    <figure className={`product-gallery ${product.images.length > 1 ? "product-gallery--multiple" : ""}`}>
      <div className="gallery-image">
        {current
          ? <Image src={current} alt={`${product.name}, photo ${selected + 1}`} fill unoptimized />
          : <ImageIcon aria-label="No product photo" />}
      </div>
      {product.images.length > 1 && (
        <div className="gallery-thumbs" aria-label="Product photos" role="group">
          {product.images.map((image, index) => (
            <button key={image} type="button" aria-label={`View photo ${index + 1}`}
              aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <Image src={image} alt="" width={70} height={64} unoptimized />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
