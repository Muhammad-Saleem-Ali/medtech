"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { categoryIcon, type CatalogCategory } from "@/data/categories";
import { homeCategoryHref } from "@/data/homeCategories";
import { CatalogImage } from "@/components/ui/CatalogImage";

type Category = Pick<CatalogCategory, "id" | "name" | "image">;

const categoryPhotoFallbacks: Record<string, string> = {
  "pack-wraps": "/images/products/24x24-barrier-pack-wrap.webp",
  drapes: "/images/products/patient-drape-lg.webp",
  "sterilization-trays": "/images/products/sterilization-trays-for-instruments.webp",
};

export function LandingCategorySlider({ categories }: { categories: Category[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ first: 0, visible: 5, overflow: categories.length > 5 });

  const updatePosition = useCallback(() => {
    const track = trackRef.current;
    const item = track?.firstElementChild;
    if (!track || !(item instanceof HTMLElement)) return;
    const itemWidth = item.getBoundingClientRect().width;
    const visible = Math.max(1, Math.round(track.clientWidth / itemWidth));
    const first = Math.min(Math.round(track.scrollLeft / itemWidth), Math.max(0, categories.length - visible));
    const overflow = track.scrollWidth > track.clientWidth + 1;
    setPosition({ first, visible, overflow });
  }, [categories.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(track);
    updatePosition();
    return () => observer.disconnect();
  }, [categories.length, updatePosition]);

  function showGroup(first: number) {
    const track = trackRef.current;
    const item = track?.firstElementChild;
    if (!track || !(item instanceof HTMLElement)) return;
    track.scrollTo({
      left: first * item.getBoundingClientRect().width,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className="landing-category-carousel">
      <div className="landing-category-track" id="landing-category-track" ref={trackRef} onScroll={updatePosition}>
        {categories.map(({ id, name, image }) => {
          const Icon = categoryIcon(id);
          const categoryImage = image || categoryPhotoFallbacks[id];
          return (
            <Link key={id} href={homeCategoryHref(id)} className="landing-category">
              <span className="landing-category-image">
                <CatalogImage src={categoryImage} alt="" fill sizes="(max-width: 600px) 40vw, (max-width: 850px) 28vw, 220px" fallbackIcon={<Icon size={52} strokeWidth={1.35} aria-hidden="true" />} />
              </span>
              <strong>{name}</strong>
              <small>Explore <ArrowRight size={14} aria-hidden="true" /></small>
            </Link>
          );
        })}
      </div>
      {position.overflow && (
        <div className="landing-category-controls" role="group" aria-label="Choose a category group">
          {Array.from({ length: categories.length - position.visible + 1 }, (_, index) => (
            <button type="button" key={index}
              aria-label={`Show categories ${index + 1} through ${Math.min(categories.length, index + position.visible)}`}
              aria-controls="landing-category-track"
              aria-current={position.first === index ? "true" : undefined}
              onClick={() => showGroup(index)} />
          ))}
        </div>
      )}
    </div>
  );
}
