import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LIST } from "@/lib/categories";

export function CategoryShowcase() {
  const spotlight = [
    ...CATEGORY_LIST.slice(0, 3).map((cat) => ({
      id: cat.id,
      href: `/shop?category=${cat.slug}`,
      image: cat.cardImage ?? cat.image,
      name: cat.name,
      highlight: cat.highlight,
    })),
    {
      id: "sling-bags",
      href: "/shop?category=totes&subcategory=sling-bags",
      image: "/categories/sling-bag-brown.jpg",
      name: "Sling Bags",
      highlight: "Light & Quick",
    },
  ];

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-5xl">Trending right now</h2>
          <p className="mt-1 text-base text-neutral-500 sm:text-lg">Fresh picks for the season&apos;s travel plans.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {spotlight.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-neutral-100"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="relative p-6 text-white sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">{cat.highlight}</p>
                <h3 className="mb-4 mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{cat.name}</h3>
                <span className="inline-block rounded-full bg-white px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-black transition-colors group-hover:bg-black group-hover:text-white">
                  Shop now
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Edge-to-edge scrolling image strip covering every category. */
export function CategoryStrip() {
  return (
    <section className="bg-white pb-14 sm:pb-20">
      <div className="mb-8 px-5 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-5xl">Find your carry</h2>
        <p className="mt-1 text-base text-neutral-500 sm:text-lg">Every North Pole collection, side by side.</p>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto">
        {CATEGORY_LIST.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group relative aspect-square w-[70%] shrink-0 snap-start overflow-hidden bg-neutral-100 sm:w-[40%] lg:w-auto lg:flex-1"
          >
            <Image
              src={cat.image}
              alt={cat.name}
              fill
              sizes="(min-width: 1024px) 20vw, 70vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-5 py-2 text-xs font-bold text-black">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
