"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { CatalogImage } from "@/components/ui/CatalogImage";

export function ProductGallery({ images, name, initialImage }: { images: string[]; name: string; initialImage?: string }) {
  const initialIndex = Math.max(0, initialImage ? images.indexOf(initialImage) : 0);
  const [selected, setSelected] = useState(initialIndex);
  const [thumbStart, setThumbStart] = useState(Math.min(initialIndex, Math.max(0, images.length - 4)));
  const hasThumbArrows = images.length > 4;
  const lastStart = Math.max(0, images.length - 4);
  const current = images[selected] ?? images[0];
  return (
    <figure className="product-gallery">
      <div className="gallery-image">
        <CatalogImage src={current} alt={`${name}, photo ${selected + 1}`} fill sizes="(max-width: 900px) 100vw, 50vw" />
      </div>
      {images.length > 0 && (
        <div className="gallery-thumb-strip" aria-label="Product photos" role="group">
          {hasThumbArrows && <button className="gallery-thumb-arrow" type="button" aria-label="Previous thumbnails"
            disabled={thumbStart === 0} onClick={() => setThumbStart((start) => Math.max(0, start - 1))}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>}
          <div className="gallery-thumbs">
            {images.slice(thumbStart, thumbStart + 4).map((image, offset) => {
              const index = thumbStart + offset;
              return <button key={`${image}-${index}`} type="button" aria-label={`View photo ${index + 1}`}
                aria-pressed={selected === index} onClick={() => setSelected(index)}>
                <CatalogImage src={image} alt="" width={100} height={100} compact />
              </button>;
            })}
          </div>
          {hasThumbArrows && <button className="gallery-thumb-arrow" type="button" aria-label="Next thumbnails"
            disabled={thumbStart >= lastStart} onClick={() => setThumbStart((start) => Math.min(lastStart, start + 1))}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>}
        </div>
      )}
    </figure>
  );
}
