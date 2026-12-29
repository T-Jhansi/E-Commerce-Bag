"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CATALOG_PRODUCTS } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { setHeroTheme } from "@/lib/hero-theme";

interface Slide {
  nav: string;
  productId: string;
  photo: string;
  headline: [string, string];
  sub: string;
  caption: [string, string];
  bg: string; // photo backdrop colour, fills the whole hero behind the text
  dark: boolean; // dark text on light backdrops, white text on dark ones
}

const SLIDES: Slide[] = [
  {
    nav: "Backpack",
    productId: "BAG-177",
    photo: "/hero/photo-backpack.webp",
    headline: ["Carry the day", "Without a worry"],
    sub: "Roomy compartments, padded straps and a print that stands out in any crowd. Built for campus, commute and everything in between.",
    caption: ["Packed for everything,", "light on your shoulders"],
    bg: "#ffffff",
    dark: true,
  },
  {
    nav: "Luggage",
    productId: "BAG-151",
    photo: "/hero/photo-luggage-yellow.webp",
    headline: ["Travel further", "Without limits"],
    sub: "Hard-shell trolleys with smooth spinner wheels and a locking telescopic handle. Glide through every gate.",
    caption: ["Every journey,", "rolling smoothly"],
    bg: "#ffffff",
    dark: true,
  },
  {
    nav: "Sling Bag",
    productId: "BAG-225",
    photo: "/hero/photo-sling-yellow.webp",
    headline: ["Stand out", "Without trying"],
    sub: "A clean, compact sling for the essentials. Light on the shoulder, sharp with every outfit.",
    caption: ["Small bag,", "big presence"],
    bg: "#ffffff",
    dark: true,
  },
  {
    nav: "Tote Bag",
    productId: "BAG-226",
    photo: "/hero/photo-tote-yellow.webp",
    headline: ["Everyday carry", "Without the fuss"],
    sub: "A roomy, easy-going tote for work, errands and weekends. Grab it and go.",
    caption: ["Room for it all,", "effortlessly"],
    bg: "#ffffff",
    dark: true,
  },
  {
    nav: "Rucksack",
    productId: "BAG-161",
    photo: "/hero/photo-rucksack-yellow.webp",
    headline: ["Weekend ready", "Without trying"],
    sub: "Big-capacity rucksacks with space for it all. Carry it up the trail, up the stairs, anywhere.",
    caption: ["Pack once,", "go anywhere"],
    bg: "#ffffff",
    dark: true,
  },
];

const INTERVAL = 2000;

// each piece of copy rises in one after another once the slide has started to wipe in
const stagger = (n: number) => ({ animationDelay: `${280 + n * 90}ms` });

function sizesFor(productId: string): string[] {
  const product = CATALOG_PRODUCTS.find((p) => p.id === productId);
  if (!product?.group) return [];
  return CATALOG_PRODUCTS.filter((p) => p.group === product.group && p.size).map((p) => p.size as string);
}

export function HeroShowcase() {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % SLIDES.length), INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused]);

  useEffect(() => setSize(null), [active]);

  // let the site header take on the current slide's colour
  useEffect(() => {
    setHeroTheme({ bg: SLIDES[active].bg, dark: SLIDES[active].dark });
  }, [active]);
  useEffect(() => () => setHeroTheme(null), []);

  // the outgoing slide stays underneath while the next one wipes in over it
  const [leaving, setLeaving] = useState<number | null>(null);
  const last = useRef(0);
  useEffect(() => {
    if (last.current === active) return;
    setLeaving(last.current);
    last.current = active;
    const t = setTimeout(() => setLeaving(null), 900);
    return () => clearTimeout(t);
  }, [active]);

  const go = (dir: number) => setActive((i) => (i + dir + SLIDES.length) % SLIDES.length);
  const current = SLIDES[active];

  return (
    <section
      className="relative isolate h-[740px] w-full overflow-hidden lg:h-[82vh] lg:max-h-[780px] lg:min-h-[600px]"
      style={{ backgroundColor: current.bg, transition: "background-color 300ms" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured bags"
    >
      {SLIDES.map((slide, i) => {
        const on = i === active;
        const product = CATALOG_PRODUCTS.find((p) => p.id === slide.productId);
        const sizes = sizesFor(slide.productId);
        const ink = slide.dark ? "text-neutral-900" : "text-white";
        const inkSoft = slide.dark ? "text-neutral-900/70" : "text-white/75";
        const chipOn = slide.dark ? "bg-neutral-900 text-white" : "bg-white text-neutral-900";
        const chipOff = slide.dark ? "bg-neutral-900/10 text-neutral-900 hover:bg-neutral-900/20" : "bg-white/15 text-white hover:bg-white/25";
        const ring = slide.dark ? "border-neutral-900/30 text-neutral-900 hover:bg-neutral-900/10" : "border-white/40 text-white hover:bg-white/10";
        const href = product ? `/shop/${product.slug}` : "/shop";
        return (
          <div
            key={slide.nav}
            className={`absolute inset-0 ${on ? "hs-wipe z-20" : i === leaving ? "z-10" : "pointer-events-none opacity-0"}`}
            style={{ backgroundColor: slide.bg }}
            aria-hidden={!on}
          >
            {/* photo: full height, right side on desktop, top on mobile; fades into the backdrop colour */}
            <div className="absolute inset-x-0 top-0 h-[47%] overflow-hidden lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[74%]">
              <div className={`absolute inset-0 origin-bottom lg:origin-right ${on ? "hs-zoom" : ""}`}>
                <Image
                  src={slide.photo}
                  alt={`North Pole ${slide.nav.toLowerCase()}`}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 74vw, 100vw"
                  className={`object-contain object-bottom lg:object-right ${on ? "hs-photo" : ""}`}
                />
              </div>
              <div
                className="absolute inset-0 lg:hidden"
                style={{ background: `linear-gradient(to bottom, transparent 70%, ${slide.bg})` }}
              />
            </div>

            {/* extra scrim behind the copy block on mobile: the photo's own fade (above)
                only covers its 47%-height box, which isn't enough contrast once the
                headline sits over the photo -- this guarantees legibility regardless. */}
            <div
              className="absolute inset-x-0 bottom-0 h-[62%] lg:hidden"
              style={{ background: `linear-gradient(to bottom, transparent, ${slide.bg} 38%)` }}
            />

            {/* copy */}
            <div className="relative mx-auto flex h-full max-w-[1440px] items-end px-5 pb-16 sm:px-10 lg:items-center lg:pb-0">
              <div className={`max-w-[640px] ${ink}`}>
                <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.6rem]">
                  <span className={`block ${on ? "hs-up" : ""}`} style={stagger(0)}>{slide.headline[0]}</span>
                  <span className={`block ${on ? "hs-up" : ""}`} style={stagger(1)}>{slide.headline[1]}</span>
                </h1>
                <p className={`mt-5 text-base leading-relaxed sm:text-xl ${inkSoft} ${on ? "hs-up" : ""}`} style={stagger(2)}>{slide.sub}</p>

                {product && (
                  <div className={`mt-6 flex flex-wrap items-end gap-x-8 gap-y-3 ${on ? "hs-up" : ""}`} style={stagger(3)}>
                    <div>
                      <p className={`text-sm uppercase tracking-[0.2em] ${inkSoft}`}>{product.name.replace(/\\/g, "")}</p>
                      <p className="mt-1 text-5xl font-semibold tracking-tight sm:text-6xl">{formatINR(product.price)}</p>
                      <p className={`mt-1 text-sm sm:text-base ${inkSoft}`}>MRP, inclusive of all taxes</p>
                    </div>
                    {sizes.length > 0 && (
                      <div>
                        <p className={`text-sm ${inkSoft}`}>Choose your size:</p>
                        <div className="mt-2 flex gap-2">
                          {sizes.map((s) => (
                            <button
                              key={s}
                              onClick={() => setSize(s)}
                              className={`grid h-12 w-12 place-items-center rounded-full text-base font-medium transition ${
                                (size ?? sizes[0]) === s ? chipOn : chipOff
                              }`}
                            >
                              {s.replace(/["\\]/g, "")}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className={`mt-8 flex items-center gap-3 ${on ? "hs-up" : ""}`} style={stagger(4)}>
                  <button onClick={() => go(-1)} aria-label="Previous product" className={`grid h-12 w-12 place-items-center rounded-full border ${ring}`}>
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button onClick={() => go(1)} aria-label="Next product" className={`grid h-12 w-12 place-items-center rounded-full border ${ring}`}>
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <Link
                    href={href}
                    className={`ml-2 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold transition hover:opacity-90 ${slide.dark ? "bg-neutral-900 text-white" : "bg-white text-neutral-900"}`}
                  >
                    Shop the look <ArrowRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* progress */}
      <div className="absolute inset-x-0 bottom-5 z-10 mx-auto flex max-w-[1440px] gap-1.5 px-5 sm:px-10" aria-hidden>
        {SLIDES.map((s, i) => (
          <span key={s.nav} className={`h-1 w-10 overflow-hidden rounded-full ${current.dark ? "bg-neutral-900/20" : "bg-white/25"}`}>
            {i === active && !paused && <span key={`bar-${active}`} className={`hs-bar block h-full ${current.dark ? "bg-neutral-900" : "bg-white"}`} style={{ animationDuration: `${INTERVAL}ms` }} />}
            {i === active && paused && <span className={`block h-full w-full ${current.dark ? "bg-neutral-900/70" : "bg-white/70"}`} />}
            {i < active && <span className={`block h-full w-full ${current.dark ? "bg-neutral-900/40" : "bg-white/50"}`} />}
          </span>
        ))}
      </div>
    </section>
  );
}
