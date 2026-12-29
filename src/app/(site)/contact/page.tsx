import Link from "next/link";

export const metadata = { title: "Contact Us — North Pole" };

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/" className="text-sm text-slate-500 hover:text-amber-600">
        ← Back home
      </Link>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">North Pole</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-950">Contact Us</h1>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>Need help with an order, a repair or a warranty claim? Use one of the links below.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><Link href="/service" className="text-amber-600 underline">Book a repair or track a ticket</Link></li>
          <li><Link href="/warranty" className="text-amber-600 underline">Register a warranty or file a claim</Link></li>
          <li><Link href="/dealers" className="text-amber-600 underline">Find a dealer near you</Link></li>
        </ul>
      </div>
    </main>
  );
}
