import Link from "next/link";

const VALUES = [
  { title: "Built for relentless journeys", description: "Tested across monsoons, treks and daily commutes." },
  { title: "Ergonomic by design", description: "Back panels engineered to spread the load evenly." },
  { title: "Registered warranty", description: "Cover against defects and zipper failures." },
  { title: "Made to last", description: "Built for years, not seasons." },
];

export function BrandStory() {
  return (
    <section className="bg-[#f4f1ec] py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-5 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-5xl">Obsessed down to the stitch</h2>
        <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-neutral-700 sm:text-2xl">
          Stitch counts, stress-tested zippers and durable materials, so each bag becomes part of your daily routine
          rather than a disposable accessory.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-black/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title}>
              <h3 className="text-sm font-bold text-black">{v.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">{v.description}</p>
            </div>
          ))}
        </div>

        <Link
          href="/shop"
          className="mt-12 inline-block rounded-full bg-black px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
        >
          Explore the catalog
        </Link>
      </div>
    </section>
  );
}
