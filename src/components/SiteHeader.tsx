"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, ShoppingBag, User, Menu, ChevronDown, Heart } from "lucide-react";
import { MegaMenu } from "@/components/MegaMenu";
import { MobileNav } from "@/components/MobileNav";
import { ServicesMenu } from "@/components/ServicesMenu";
import { useSiteUI } from "@/components/SiteUIProvider";
import { useCart } from "@/hooks/use-cart";
import { useProducts } from "@/hooks/use-products";
import { useWishlist } from "@/hooks/use-wishlist";
import { CATEGORY_LIST, CATEGORY_META } from "@/lib/categories";
import { ProductCategory } from "@/lib/types";
import { shade, useHeroTheme } from "@/lib/hero-theme";

// Keep this list short: About Us + Contact Us + a "Services" dropdown for the
// rest. Flattening Maintenance & Service/Clock Room/Warranty/Dealers into the
// main row (as plain links) overflowed the header at common laptop widths
// (1280-1440px) -- the exact bug fixed once already in 0561fdd.
const NAV_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export function SiteHeader() {
  const { setCartOpen, setMobileNavOpen, setSearchOpen } = useSiteUI();
  const { count } = useCart();
  const { ids: wishlistIds } = useWishlist();
  const { products } = useProducts();
  const [activeCategory, setActiveCategory] = useState<ProductCategory | null>(null);
  const [productsOpen, setProductsOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const hero = useHeroTheme();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // On the home page, at the very top, the header takes the hero's colour.
  const blend = hero !== null && !scrolled && !productsOpen && !servicesOpen && activeCategory === null;

  const activeMeta = activeCategory ? CATEGORY_META[activeCategory] : null;
  const featuredProduct = activeCategory
    ? products.find((p) => p.category === activeCategory && p.featured) ??
      products.find((p) => p.category === activeCategory)
    : undefined;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-700 ${blend ? "hdr-blend border-transparent bg-origin-border" : "border-neutral-200 bg-white"} ${blend && hero && !hero.dark ? "hdr-on-dark" : ""}`}
      style={blend && hero ? { backgroundColor: hero.bg, backgroundImage: `linear-gradient(to bottom, ${shade(hero.bg, -3)}, ${hero.bg})` } : undefined}
    >

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 sm:h-24 items-center justify-between gap-4 md:gap-8">
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="hdr-icon -ml-2 rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              aria-label="Open navigation menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>

          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image src="/north-pole-logo.png" alt="North Pole" width={350} height={135} priority className="h-auto w-[120px] object-contain sm:w-[160px]" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex xl:gap-2">
            <div
              className="relative"
              onMouseEnter={() => {
                setProductsOpen(true);
                setServicesOpen(false);
              }}
              onMouseLeave={() => setProductsOpen(false)}
            >
              <Link
                href="/shop"
                onClick={() => setProductsOpen(false)}
                className="flex items-center gap-1 whitespace-nowrap px-3 py-2 text-[13px] font-semibold tracking-wide text-black underline-offset-4 hover:underline"
              >
                Products
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${productsOpen ? "rotate-180" : ""}`} />
              </Link>
              {productsOpen && (
                <div className="absolute left-1/2 top-full z-50 w-[640px] -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
                  <div className="grid grid-cols-4 gap-6">
                    {CATEGORY_LIST.map((cat) => (
                      <div key={cat.id}>
                        <Link
                          href={`/shop?category=${cat.slug}`}
                          onClick={() => setProductsOpen(false)}
                          className="text-sm font-extrabold text-slate-950 hover:text-amber-600"
                        >
                          {cat.name}
                        </Link>
                        <ul className="mt-2 space-y-1.5">
                          {cat.subcategories.map((sub) => (
                            <li key={sub.slug}>
                              <Link
                                href={`/shop?category=${cat.slug}&subcategory=${sub.slug}`}
                                onClick={() => setProductsOpen(false)}
                                className="text-xs text-slate-600 hover:text-amber-600"
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setProductsOpen(false)}
                    className="mt-5 inline-block text-xs font-bold uppercase tracking-wide text-slate-950 underline-offset-4 hover:underline"
                  >
                    Shop all products
                  </Link>
                </div>
              )}
            </div>
            <div
              className="relative"
              onMouseEnter={() => {
                setServicesOpen(true);
                setActiveCategory(null);
                setProductsOpen(false);
              }}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                className="flex items-center gap-1 whitespace-nowrap px-3 py-2 text-[13px] font-semibold tracking-wide text-black underline-offset-4 hover:underline"
              >
                Services
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${servicesOpen ? "rotate-180" : ""}`} />
              </button>
              <ServicesMenu open={servicesOpen} onClose={() => setServicesOpen(false)} />
            </div>
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onMouseEnter={() => {
                  setActiveCategory(null);
                  setProductsOpen(false);
                  setServicesOpen(false);
                }}
                className="whitespace-nowrap px-3 py-2 text-[13px] font-semibold tracking-wide text-black underline-offset-4 hover:underline"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="hdr-icon flex items-center gap-2 rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
              aria-label="Search products"
            >
              <Search className="h-5 w-5 text-slate-600" />
            </button>
            <Link
              href="/account?tab=wishlist"
              className="hdr-icon relative rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
              aria-label="Wishlist"
              title="Saved items"
            >
              <Heart className="h-5 w-5 text-slate-600" />
              {wishlistIds.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-extrabold tabular-nums text-slate-950 shadow-xs">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link href="/account" className="hdr-icon rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950" aria-label="Account" title="My account & orders">
              <User className="h-5 w-5 text-slate-600" />
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="ml-1 flex items-center gap-2.5 rounded-lg bg-slate-950 px-3.5 py-2 text-white shadow-sm transition-all hover:bg-slate-800 active:scale-95"
              aria-label={`Shopping cart with ${count} items`}
            >
              <div className="relative">
                <ShoppingBag className="h-5 w-5 text-amber-400" />
                {count > 0 && (
                  <span className="absolute -right-2 -top-1.5 min-w-[16px] rounded-full bg-amber-400 px-1.5 py-0.2 text-center text-[10px] font-extrabold tabular-nums text-slate-950">
                    {count}
                  </span>
                )}
              </div>
              <span className="hidden text-xs font-bold uppercase tracking-wide sm:inline">Cart</span>
            </button>
          </div>
        </div>
      </div>

      <MegaMenu category={activeMeta} featuredProduct={featuredProduct} onClose={() => setActiveCategory(null)} />
      <MobileNav />
    </header>
  );
}
