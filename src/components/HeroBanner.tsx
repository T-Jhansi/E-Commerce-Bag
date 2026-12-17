"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Slide {
  id: string;
  eyebrow: string;
  headline: string;
  sub: string;
  cta: string;
  href: string;
  image: string;
}

const SLIDES: Slide[] = [
  {
    id: "slide-1",
    eyebrow: "The 2026 Travel Edition",
    headline: "Pack smart.\nTravel further.",
    sub: "Weatherproof backpacks and hard-shell trolleys made for everyday journeys.",
    cta: "Shop now",
    href: "/shop",
    image: "/products/backpacks.jpg",
  },
  {
    id: "slide-2",
    eyebrow: "Travel collection",
    headline: "Go the\ndistance.",
    sub: "Lightweight duffels and trolleys for weekend trips, treks and international gates.",
    cta: "Explore travel",
    href: "/shop?category=travel",
    image: "/products/travel.jpg",
  },
  {
    id: "slide-3",
    eyebrow: "Laptop bags",
    headline: "Work on\nthe move.",
    sub: "Drop-safe laptop compartments, built for the boardroom and the commute.",
    cta: "Shop laptop bags",
    href: "/shop?category=laptop-bags",
    image: "/products/laptop-bags.jpg",
  },
];

export function HeroBanner() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive((i) => (i + 1) % SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, [active]);

  const go = (dir: number) => setActive((i) => (i + dir + SLIDES.length) % SLIDES.length);

  return (
    <section className="relative h-[78vh] min-h-[520px] w-full overflow-hidden bg-neutral-900 text-white">
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${idx === active ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={idx !== active}
        >
          <Image
            src={slide.image}
            alt=""
            fill
            priority={idx === 0}
            sizes="100vw"
            className={`object-cover transition-transform duration-[7000ms] ease-out ${idx === active ? "scale-105" : "scale-100"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />

          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-5 pb-16 sm:px-10 sm:pb-20">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80">{slide.eyebrow}</p>
            <h1 className="mb-5 whitespace-pre-line text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              {slide.headline}
            </h1>
            <p className="mb-8 max-w-md text-sm text-white/85 sm:text-base">{slide.sub}</p>
            <Link
              href={slide.href}
              className="inline-flex items-center rounded-full bg-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-black hover:text-white"
            >
              {slide.cta}
            </Link>
          </div>
        </div>
      ))}

      <div className="absolute bottom-6 right-5 z-10 flex items-center gap-4 sm:bottom-10 sm:right-10">
        <span className="text-xs font-semibold tabular-nums tracking-widest text-white/80">
          {String(active + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
        </span>
        <button
          onClick={() => go(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 transition-colors hover:bg-white hover:text-black"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => go(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 transition-colors hover:bg-white hover:text-black"
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 flex h-1">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setActive(idx)}
            className="relative flex-1 bg-white/20"
            aria-label={`Go to slide ${idx + 1}`}
          >
            <span className={`absolute inset-y-0 left-0 bg-white transition-all ${idx === active ? "w-full duration-[6000ms] ease-linear" : "w-0 duration-0"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
