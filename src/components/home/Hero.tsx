"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { homeCategoryHref } from "@/data/homeCategories";

const slides = [
  {
    category: "Wipes",
    src: "/images/banners/wipes.png",
    description: "Professional veterinary wipes for quick, gentle cleaning throughout the day.",
    alt: "Veterinarian cleaning a golden retriever beside veterinary wipes",
    href: homeCategoryHref("wipes"),
  },
  {
    category: "Gloves",
    src: "/images/banners/gloves.png",
    description: "Dependable exam gloves for hands-on care, examinations, and daily clinical work.",
    alt: "Veterinary professional putting on blue examination gloves near a dog",
    href: homeCategoryHref("gloves"),
  },
  {
    category: "Gowns",
    src: "/images/banners/gowns.png",
    description: "Comfortable protective gowns for a cleaner, more confident clinical routine.",
    alt: "Veterinarian caring for a golden retriever with blue protective gowns",
    href: homeCategoryHref("surgical-gowns"),
  },
] as const;

export function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [active, paused]);

  return (
    <section className="home-hero" aria-label="Featured veterinary collections" aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
      <div className="hero-slider">
        <div className="hero-slides" style={{ transform: `translateX(-${active * 100}%)` }}>
          {slides.map((slide, index) => (
            <div className="hero-slide" key={slide.category} aria-hidden={index !== active}>
              <div className="hero-media">
                <Image src={slide.src} alt={slide.alt} fill preload={index === 0} sizes="100vw" />
              </div>
              <div className="hero-panel">
                <p className="hero-panel-kicker">VETORA / {slide.category.toUpperCase()}</p>
                <h1>Everyday essentials <br />for exceptional <br /><span>veterinary care.</span></h1>
                <p className="hero-panel-description">{slide.description}</p>
                <Link href={slide.href} className="button button--primary hero-panel-cta" tabIndex={index === active ? 0 : -1}>
                  Shop {slide.category} <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div className="hero-controls" role="group" aria-label="Choose a banner">
          <div className="hero-dots">
            {slides.map((slide, index) => (
              <button key={slide.category} type="button" aria-label={`Show ${slide.category} banner`}
                aria-current={index === active ? "true" : undefined} onClick={() => setActive(index)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
