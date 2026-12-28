"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { homeCategoryHref } from "@/data/homeCategories";

const slides = [
  {
    category: "Everyday hygiene",
    title: "Thoughtful care starts with the essentials.",
    description: "Discover practical supplies that support the small moments and the big ones in veterinary care.",
    src: "/images/banners/wipes.png",
    href: homeCategoryHref("wipes"),
    action: "Explore wipes",
  },
  {
    category: "Hands-on protection",
    title: "Ready for every moment of care.",
    description: "Find everyday exam supplies designed to help your team work with confidence.",
    src: "/images/banners/gloves.png",
    href: homeCategoryHref("gloves"),
    action: "Explore gloves",
  },
  {
    category: "Clinical wear",
    title: "Comfort for the work that matters.",
    description: "Browse protective wear and clinic essentials for a cleaner daily routine.",
    src: "/images/banners/gowns.png",
    href: homeCategoryHref("surgical-gowns"),
    action: "Explore gowns",
  },
] as const;

export function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setActive((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section className="landing-hero" aria-label="Featured veterinary collections" aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
      <div className="landing-hero-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        {slides.map((slide, index) => (
          <div className="landing-hero-slide" key={slide.category} aria-hidden={index !== active}>
            <Image className="landing-hero-image" src={slide.src} alt="" fill priority={index === 0} sizes="(max-width: 1500px) 100vw, 1440px" />
            <div className="landing-hero-shade" />
            <div className="landing-hero-copy">
              <span className="landing-hero-eyebrow">{slide.category}</span>
              <h1>{slide.title}</h1>
              <p>{slide.description}</p>
              <div className="landing-hero-actions">
                <Link href={slide.href} className="landing-hero-button" tabIndex={index === active ? 0 : -1}>{slide.action}<ArrowRight size={17} aria-hidden="true" /></Link>
                <Link href="/products" className="landing-hero-secondary" tabIndex={index === active ? 0 : -1}>All products <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="landing-hero-controls" role="group" aria-label="Choose a featured collection">
        {slides.map((slide, index) => (
          <button type="button" key={slide.category} aria-label={`Show ${slide.category} slide`}
            aria-current={index === active ? "true" : undefined} onClick={() => setActive(index)} />
        ))}
      </div>
    </section>
  );
}
