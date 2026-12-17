import Link from "next/link";

const MESSAGES = [
  { text: "Home delivery in Kochi city within 30 minutes in working hours", tag: "Kochi" },
  { text: "Pack smart. Travel further", tag: "New season" },
  { text: "Free shipping on orders above ₹2,500", tag: "All India" },
  { text: "Register your purchase for manufacturer warranty", tag: "Protected" },
  { text: "Clock Room safekeeping at every flagship store", tag: "In store" },
];

/** Full-width scrolling ticker that sits above the header. */
export function AnnouncementBar() {
  // The track holds two copies so the -50% translate loops seamlessly.
  const items = [...MESSAGES, ...MESSAGES, ...MESSAGES, ...MESSAGES];

  return (
    <Link href="/shop" className="block overflow-hidden bg-black py-2.5 text-white" aria-label="Shop the collection">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {items.map((m, i) => (
          <span key={i} className="flex shrink-0 items-center gap-3 px-6 text-[11px] font-semibold uppercase tracking-[0.18em]">
            <span>{m.text}</span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] text-black">{m.tag}</span>
            <span className="text-white/40">✦</span>
          </span>
        ))}
      </div>
    </Link>
  );
}
