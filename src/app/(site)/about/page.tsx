import Link from "next/link";

export const metadata = { title: "About Us — North Pole" };

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/" className="text-sm text-slate-500 hover:text-amber-600">
        ← Back home
      </Link>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">North Pole</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-950">About Us</h1>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          North Pole makes backpacks, travel luggage, laptop bags and slings built for everyday journeys and long hauls
          alike.
        </p>
        <p>
          Beyond bags, we look after them too: book a repair, reserve bag storage at a store, register your warranty or
          find an authorized dealer near you.
        </p>
      </div>
    </main>
  );
}
