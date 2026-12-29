import Link from "next/link";
import { ArrowRight } from "lucide-react";

const YELLOW = "#fdcf00";

const ICON_PROPS = {
  width: 112,
  height: 112,
  viewBox: "0 0 64 64",
  fill: "none",
  stroke: YELLOW,
  strokeWidth: 3.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const WrenchIcon = () => (
  <svg {...ICON_PROPS} className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden>
    <path d="M44 10a12 12 0 0 0-11 16L12 47a5 5 0 0 0 7 7l21-21a12 12 0 0 0 16-11l-8 5-6-2-2-6z" />
  </svg>
);
const PackageCheckIcon = () => (
  <svg {...ICON_PROPS} className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden>
    <path d="M52 34V20L32 9 12 20v24l20 11 6-3" />
    <path d="M12 20l20 11 20-11M32 31v24" />
    <path d="M42 48l5 5 9-10" />
  </svg>
);
const ShieldCheckIcon = () => (
  <svg {...ICON_PROPS} className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden>
    <path d="M32 8 13 15v15c0 12 8 21 19 26 11-5 19-14 19-26V15z" />
    <path d="m23 32 6 6 12-13" />
  </svg>
);
const PinIcon = () => (
  <svg {...ICON_PROPS} className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden>
    <path d="M32 57S13 40 13 26a19 19 0 0 1 38 0c0 14-19 31-19 31z" />
    <circle cx="32" cy="26" r="6" />
  </svg>
);

const ITEMS = [
  { href: "/service", name: "Maintenance & Service", text: "Book a repair, track a ticket.", Icon: WrenchIcon },
  { href: "/clock-room", name: "Clock Room", text: "Reserve bag storage at a store.", Icon: PackageCheckIcon },
  { href: "/warranty", name: "Register Warranty", text: "Protect your purchase, file a claim.", Icon: ShieldCheckIcon },
  { href: "/dealers", name: "Find a Dealer", text: "Authorized stores near you.", Icon: PinIcon },
];

export function WhatWeOffer() {
  return (
    <section className="bg-black py-14 text-white sm:py-16">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="mb-10 text-center sm:mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">What We Offer</h2>
          <p className="mt-2 text-base text-neutral-300 sm:text-xl">Convenient services to keep your travel companion ready for every journey.</p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4">
          {ITEMS.map(({ href, name, text, Icon }) => (
            <Link key={href} href={href} className="group flex flex-col items-center text-center">
              <span
                className="flex h-24 w-24 items-center justify-center rounded-[28px] border transition-transform duration-300 group-hover:-translate-y-1 sm:h-28 sm:w-28"
                style={{
                  borderColor: "rgba(253,207,0,0.55)",
                  background: "radial-gradient(circle at 50% 50%, rgba(253,207,0,0.16), rgba(253,207,0,0.03) 70%)",
                }}
              >
                <Icon />
              </span>
              <h3 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">{name}</h3>
              <p className="mt-3 max-w-[16rem] text-base leading-relaxed text-neutral-300 sm:text-lg">{text}</p>
              <span className="mt-7 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide sm:text-base">
                Explore <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
