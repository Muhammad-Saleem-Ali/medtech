"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, Search, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { categoryHref, categoryIcon, type CatalogCategory } from "@/data/categories";
import { links } from "@/lib/site";
import { Brand } from "./Brand";
import { CartLink } from "@/components/shop/CartLink";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { authClient } from "@/lib/shop/auth-client";

export function Header({ categories }: { categories: CatalogCategory[] }) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const firstName = session?.user.name.trim().split(/\s+/)[0];
  const accountLabel = firstName || (session ? "Account" : "Sign in");
  const accountHref = session ? "/account" : "/login";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const productRef = useRef<HTMLDivElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const categoriesButton = useRef<HTMLButtonElement>(null);

  function closeMenus() {
    setCategoriesOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!productRef.current?.contains(target)) setCategoriesOpen(false);
      if (!headerRef.current?.contains(target)) setMobileOpen(false);
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (categoriesOpen) {
        setCategoriesOpen(false);
        categoriesButton.current?.focus();
      } else if (mobileOpen) {
        setMobileOpen(false);
        mobileButton.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [categoriesOpen, mobileOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className={`announcement ${pathname === "/" ? "announcement--home" : ""}`}>
        <span>Everyday supplies for veterinary care</span>
        <Link href="/contact" onClick={closeMenus}>Get product support <ArrowRight size={13} aria-hidden="true" /></Link>
      </div>
      <header className={`site-header ${pathname === "/" ? "site-header--home" : ""}`} ref={headerRef}>
        <div className="shell header-inner">
          <Brand onClick={closeMenus} />
          <nav aria-label="Main navigation" id="main-navigation" className={`main-navigation ${mobileOpen ? "is-open" : ""}`}>
            {links.filter(({ href }) => href !== "/quality").map(({ href, label }) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
              const link = <Link href={href} onClick={closeMenus} className={active ? "nav-link is-active" : "nav-link"} aria-current={pathname === href ? "page" : undefined}>{label}</Link>;
              return href === "/products" ? (
                <div className="nav-products" ref={productRef} key={href}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setCategoriesOpen(false);
                  }}>
                  <div className="nav-product-trigger">
                    {link}
                    <button type="button" ref={categoriesButton} aria-label="Product categories" aria-expanded={categoriesOpen}
                      aria-controls="product-navigation" className="nav-chevron" onClick={() => setCategoriesOpen(!categoriesOpen)}>
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <div id="product-navigation" className="nav-dropdown" hidden={!categoriesOpen}>
                    {categories.map(({ id, name }) => {
                      const Icon = categoryIcon(id);
                      return <Link href={categoryHref(id)} onClick={closeMenus} key={id}><Icon size={17} aria-hidden="true" />{name}</Link>;
                    })}
                  </div>
                </div>
              ) : <div className={href === "/contact" ? "nav-contact" : undefined} key={href}>{link}</div>;
            })}
          </nav>
          <div className="header-actions">
            <form className="header-search" action="/products" role="search">
              <label htmlFor="header-product-search" className="sr-only">Search products</label>
              <input id="header-product-search" name="q" type="search" placeholder="Search products..." />
              <button type="submit" aria-label="Search products"><Search size={18} aria-hidden="true" /></button>
            </form>
            <Link href="/products?focus=search" className="icon-button mobile-search-link" aria-label="Search products" onClick={closeMenus}><Search size={21} aria-hidden="true" /></Link>
            <Link href={accountHref} className="header-account-button" aria-label={session ? `My account, ${firstName || session.user.email}` : accountLabel} onClick={closeMenus}>
              <LinkFeedback><UserRound size={19} aria-hidden="true" /></LinkFeedback>
              <span className="header-account-label">{accountLabel}</span>
            </Link>
            <CartLink onClick={closeMenus} />
            <button type="button" className="icon-button menu-toggle" ref={mobileButton}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-controls="main-navigation"
              aria-expanded={mobileOpen} onClick={() => { setMobileOpen(!mobileOpen); setCategoriesOpen(false); }}>
              {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
