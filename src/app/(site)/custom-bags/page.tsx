import type { Metadata } from "next";
import Image from "next/image";
import { CUSTOM_GALLERY } from "@/lib/custom-gallery";

export const metadata: Metadata = { title: "Customised Bags — North Pole" };

const TERMS: [string, string[]][] = [
  [
    "Customised bag manufacturing",
    [
      "A minimum order quantity (MOQ) is required for customised orders.",
      "Additional charges apply for logo printing and designing.",
      "Work begins only after the order is approved by email or WhatsApp.",
      "A 50% advance payment is required to start production.",
      "Delivery is available across India. Delivery charges apply.",
      "Invoicing: Composition Tax Scheme applies. A regular GST bill incurs 18% GST extra.",
    ],
  ],
  ["Payment", ["A 50% advance secures the order.", "The balance is due before delivery."]],
  ["Delivery", ["Timelines are shared on order confirmation.", "Delivery charges are communicated separately."]],
  ["Cancellation", ["Orders cannot be cancelled once production begins."]],
];

export default function CustomBagsPage() {
  return (
    <main className="mx-auto max-w-[1440px] px-5 py-14 sm:px-10">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Customised bags</h1>
      <p className="mt-3 max-w-2xl text-neutral-500">
        Delivery bags, team kits, corporate backpacks and more, made with your logo. A few of our past orders:
      </p>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {CUSTOM_GALLERY.map((src, i) => (
          <div key={src} className="relative aspect-square overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <Image src={src} alt={`Customised bag order ${i + 1}`} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-cover" />
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-10 border-t border-neutral-200 pt-10 md:grid-cols-2">
        <div id="quote">
          <h2 className="text-2xl font-extrabold">Get a quote</h2>
          <p className="mt-3 text-sm leading-7 text-neutral-600">
            Call <a className="font-semibold text-black underline" href="tel:+919995155629">+91 999 515 5629</a> or{" "}
            <a className="font-semibold text-black underline" href="tel:+919495155629">+91 949 515 5629</a>
            <br />
            Email{" "}
            <a className="font-semibold text-black underline" href="mailto:info@northpoleluggages.com">info@northpoleluggages.com</a>
          </p>
        </div>
        <div className="space-y-6">
          {TERMS.map(([title, items]) => (
            <section key={title}>
              <h3 className="text-sm font-bold">{title}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-600">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
