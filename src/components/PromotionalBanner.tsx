import Image from "next/image";
import Link from "next/link";

export function PromotionalBanner() {
  return (
    <section className="relative h-[560px] w-full overflow-hidden bg-neutral-900 text-white lg:h-auto lg:max-h-[900px] lg:min-h-[560px] lg:aspect-[2/1]">
      <Image src="/promo/travel-luggage.jpg" alt="North Pole hard-shell luggage in silver, cream, charcoal and lilac" fill sizes="100vw" className="object-cover object-[50%_50%]" />
      {/* keeps the white copy readable without dulling the whole photo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_42%_42%_at_50%_52%,rgba(0,0,0,0.68),rgba(0,0,0,0.3)_65%,transparent_100%)]" />
      <div className="relative flex h-full flex-col items-center justify-center px-5 text-center">
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80">The travel edit</p>
        <h2 className="max-w-3xl text-4xl font-extrabold leading-[1] tracking-tight sm:text-6xl">
          Ready for every journey?
        </h2>
        <p className="mt-5 max-w-lg text-sm text-white/85 sm:text-base">
          Ripstop fibres, reinforced hardware and impact-absorbing shells, from monsoon commutes to weekend treks.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop?category=travel"
            className="rounded-full bg-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-black transition-colors hover:bg-black hover:text-white"
          >
            Shop travel
          </Link>
          <Link
            href="/warranty"
            className="rounded-full border border-white/70 px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] transition-colors hover:bg-white hover:text-black"
          >
            Register warranty
          </Link>
        </div>
      </div>
    </section>
  );
}
