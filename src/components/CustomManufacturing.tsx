"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";

const SOLUTIONS = [
  "Corporate & Employee Bags",
  "Event & Promotional Bags",
  "School & Institutional Bags",
  "Retail & Private Label Bags",
  "Customised Bulk Orders",
];

const IMAGES = [
  { src: "/custom/corporate.jpg", alt: "Corporate laptop bags and backpacks" },
  { src: "/custom/events.jpg", alt: "Event team holding custom backpacks" },
  { src: "/custom/design.jpg", alt: "Custom bag design and materials studio" },
  { src: "/custom/school.jpg", alt: "Personalised school backpacks" },
];
const INTERVAL = 1000;
const FLY = 600;

export function CustomManufacturing() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => {
      setLeaving(active);
      setActive((i) => (i + 1) % IMAGES.length);
      setTimeout(() => setLeaving(null), FLY);
    }, INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused]);

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">Custom Bag Manufacturing for Every Need</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-tight text-black sm:text-5xl">
            Your Ideas. Our Expertise. Custom Bags Made for Your Brand.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-neutral-600 sm:text-lg">
            At North Pole, we specialise in customised bag solutions for corporates, events, educational institutions,
            retailers and more. From unique designs and custom sizes to materials, colours and branding, we create bags
            tailored to your specific requirements.
          </p>

          <h3 className="mt-8 text-sm font-bold uppercase tracking-[0.15em] text-black">Our Solutions Include</h3>
          <ul className="mt-4 space-y-3">
            {SOLUTIONS.map((s) => (
              <li key={s} className="flex items-center gap-3 text-base font-medium text-neutral-800">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#fdcf00]">
                  <Check className="h-3.5 w-3.5 text-black" strokeWidth={3} />
                </span>
                {s}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/custom-bags"
              className="rounded-full bg-black px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
            >
              Explore custom manufacturing
            </Link>
            <Link
              href="/custom-bags/enquiry"
              className="rounded-full border border-black px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-black hover:text-white"
            >
              Request a quote
            </Link>
          </div>
        </div>

        <div
          className="relative mx-auto aspect-square w-full max-w-[560px] lg:max-w-none"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label="Custom bag orders"
        >
          {IMAGES.map(({ src, alt }, i) => {
            const n = IMAGES.length;
            const pos = (i - active + n) % n; // 0 = front card
            const isLeaving = i === leaving;
            let transform: string;
            let opacity = 1;
            if (isLeaving) {
              transform = "translateX(55%) rotate(10deg) scale(0.96)";
              opacity = 0;
            } else if (pos === 0) transform = "none";
            else if (pos <= 2) transform = `translateY(${pos * 18}px) scale(${1 - pos * 0.05})`;
            else {
              transform = "translateY(54px) scale(0.85)";
              opacity = 0;
            }
            return (
              <div
                key={src}
                className="absolute inset-0 overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-100 shadow-2xl will-change-transform"
                style={{
                  transform,
                  opacity,
                  zIndex: isLeaving ? 50 : n - pos,
                  transition: isLeaving || pos < n - 1 ? `transform ${FLY}ms ease, opacity ${FLY}ms ease` : "none",
                }}
                aria-hidden={pos !== 0}
              >
                <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
