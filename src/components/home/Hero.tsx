import Image from "next/image";
import { ArrowUpRight, Scissors } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { categoryHref } from "@/data/categories";

export function Hero() {
  return (
    <section className="home-hero">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="hero-label"><span /> VETERINARY SURGICAL SUPPLIES</p>
          <h1>Precision for<br className="hero-break" /> <em>better animal care.</em></h1>
          <p className="hero-description">Surgical instruments, procedure packs, and operating room essentials selected for veterinary professionals.</p>
          <div className="action-row">
            <ButtonLink href="/products" arrow>Explore Products</ButtonLink>
            <ButtonLink href="/contact" variant="outline">Contact Us</ButtonLink>
          </div>
        </div>
        <div className="hero-visual">
          <Image src="/images/hero.webp" alt="Veterinary clinician in teal scrubs tending to a golden retriever on a draped table" fill preload
            sizes="(max-width: 760px) 92vw, 55vw" />
          <Link href={categoryHref("surgical-instruments")} className="hero-image-link">
            <span className="hero-image-icon"><Scissors size={22} aria-hidden="true" /></span>
            <span><strong>Surgical instruments</strong><small>Explore the collection</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
