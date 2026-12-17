"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Heart, Plus } from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";
import { addToCart } from "@/lib/cart-store";
import { isInWishlist, subscribeWishlist, toggleWishlist } from "@/lib/wishlist-store";

const SWATCHES: Record<string, string> = {
  charcoal: "#36383b",
  black: "#111111",
  olive: "#6b6b3a",
  sand: "#d8c7a3",
  navy: "#1f2a44",
  grey: "#9ca3af",
  gray: "#9ca3af",
  tan: "#b98b5e",
  brown: "#6b4a2f",
  blue: "#3b5b8c",
  green: "#3f6b4f",
  red: "#9b2c2c",
  white: "#f5f5f5",
};

function swatchFor(colorway?: string) {
  if (!colorway) return "#36383b";
  const key = colorway.toLowerCase().split(/[\s/]+/).find((w) => SWATCHES[w]);
  return key ? SWATCHES[key] : "#36383b";
}

export function ProductCard({ product }: { product: Product }) {
  const [justAdded, setJustAdded] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const outOfStock = product.stock <= 0;
  const onRequest = product.price <= 0;
  const title = product.group ?? product.name;
  const mixedColours = product.colorway === "Assorted colours";

  useEffect(() => {
    setFavorited(isInWishlist(product.id));
    return subscribeWishlist(() => setFavorited(isInWishlist(product.id)));
  }, [product.id]);

  const discountPercent = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    toggleWishlist(product.id);
  }

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (outOfStock || onRequest) return;
    addToCart(product.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  const badge = outOfStock ? "Sold out" : product.featured ? "Bestseller" : discountPercent > 0 ? `${discountPercent}% off` : null;

  return (
    <Link href={`/shop/${product.slug}`} className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-100">
        <ProductImage
          product={product}
          className={`mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-105 ${outOfStock ? "opacity-60" : ""}`}
        />

        {badge && (
          <span
            className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
              outOfStock ? "bg-neutral-500 text-white" : "bg-white text-black"
            }`}
          >
            {badge}
          </span>
        )}

        <button
          onClick={handleWishlist}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black transition-transform hover:scale-110"
          aria-label={favorited ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`h-4 w-4 ${favorited ? "fill-black" : ""}`} />
        </button>

        {!onRequest && !product.group && <button
          onClick={handleQuickAdd}
          disabled={outOfStock}
          className={`absolute inset-x-3 bottom-3 z-10 flex items-center justify-center gap-1.5 rounded-full py-3 text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-300 disabled:cursor-not-allowed lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 ${
            justAdded ? "bg-emerald-600 text-white" : "bg-black text-white hover:bg-neutral-800"
          } ${outOfStock ? "hidden" : ""}`}
          aria-label="Add to cart"
        >
          {justAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>{justAdded ? "Added" : "Add to cart"}</span>
        </button>}
      </div>

      <div className="px-1 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-sm font-semibold text-black">{title}</h3>
          {!mixedColours && product.colorway !== "As pictured" && <span
            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-black/15 ring-offset-2"
            style={{ backgroundColor: swatchFor(product.colorway) }}
            title={product.colorway}
          />}
        </div>
        <p className="mt-0.5 text-xs text-neutral-500">
          {product.category}
          {product.group ? " · More sizes" : product.colorway && product.colorway !== "As pictured" ? ` · ${product.colorway}` : ""}
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-bold tabular-nums text-black">
            {onRequest ? "Price on request" : `${product.group ? "From " : ""}${formatINR(product.price)}`}
          </span>
          {product.compareAtPrice && (
            <>
              <span className="text-xs tabular-nums text-neutral-400 line-through">{formatINR(product.compareAtPrice)}</span>
              <span className="text-xs font-semibold text-emerald-700">{discountPercent}% off</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
