"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/hooks/use-products";
import { PRODUCT_CATEGORIES, Product, ProductCategory } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { collapseRanges } from "@/lib/ranges";

/**
 * Horizontally scrolling product rail: heading, optional category tabs,
 * arrow controls and a "View all" link.
 */
export function ProductGridSection({
  title = "Bestsellers",
  subtitle = "Crowd favourites.",
  showTabs = true,
  sort = "featured",
  className = "",
}: {
  title?: string;
  subtitle?: string;
  showTabs?: boolean;
  sort?: "featured" | "newest";
  className?: string;
}) {
  const { products, ready } = useProducts();
  const [activeTab, setActiveTab] = useState<"all" | ProductCategory>("all");
  const railRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => {
    const all = collapseRanges(products);
    let out: Product[] = activeTab === "all" ? all : all.filter((p) => p.category === activeTab);
    if (sort === "featured") {
      out = [...out].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    } else {
      // Reverse first so products sharing a timestamp still list latest-added first.
      out = [...out].reverse().sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    }
    return out.slice(0, 10);
  }, [products, activeTab, sort]);

  function scroll(dir: number) {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  }

  const viewAllHref = activeTab === "all" ? "/shop" : `/shop?category=${CATEGORY_META[activeTab].slug}`;

  return (
    <section className={`bg-white py-14 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-5xl">{title}</h2>
            <p className="mt-1 text-base text-neutral-500 sm:text-lg">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={viewAllHref}
              className="mr-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-black underline-offset-4 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={() => scroll(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 text-black transition-colors hover:border-black hover:bg-black hover:text-white"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 text-black transition-colors hover:border-black hover:bg-black hover:text-white"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showTabs && (
          <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto">
            {(["all", ...PRODUCT_CATEGORIES] as const).map((c) => (
              <button
                key={c}
                onClick={() => setActiveTab(c)}
                className={`shrink-0 rounded-full border px-5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                  activeTab === c ? "border-black bg-black text-white" : "border-neutral-300 text-black hover:border-black"
                }`}
              >
                {c === "all" ? "All" : c}
              </button>
            ))}
          </div>
        )}

        {ready && list.length === 0 ? (
          <p className="text-sm text-neutral-500">No products in this category yet.</p>
        ) : (
          <div ref={railRef} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 sm:-mx-10 sm:gap-6 sm:scroll-px-10 sm:px-10">
            {list.map((product) => (
              <div key={product.id} className="w-[68%] shrink-0 snap-start sm:w-[40%] md:w-[30%] lg:w-[23%]">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
