"use client";

import Image from "next/image";
import { useState } from "react";
import { productImage, type Product } from "@/data/products";

export function ProductGallery({ product }: { product: Product }) {
  const [detail, setDetail] = useState(false);
  return (
    <figure className="product-gallery">
      <div className="gallery-image">
        <Image src={productImage(product, detail)} alt={`${product.name}, ${detail ? "detail" : "overview"} illustration`}
          fill preload={!detail} sizes="(max-width: 760px) 92vw, 48vw" />
      </div>
      <div className="gallery-thumbs" aria-label="Product imagery" role="group">
        {[false, true].map((isDetail) => (
          <button key={String(isDetail)} type="button" aria-pressed={detail === isDetail} onClick={() => setDetail(isDetail)}>
            <Image src={productImage(product, isDetail)} alt="" width={70} height={64} />
            <span>{isDetail ? "Detail" : "Overview"}</span>
          </button>
        ))}
      </div>
      <figcaption>Illustrative imagery. See the supplier listing for exact variants.</figcaption>
    </figure>
  );
}
