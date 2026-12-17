import Image from "next/image";
import Link from "next/link";
import { CATEGORY_LIST } from "@/lib/categories";
import { FooterNewsletter } from "@/components/FooterNewsletter";
import { BackToTop } from "@/components/BackToTop";

const SOCIALS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/northpoleluggages/",
    path: "M14 8.5V6.8c0-.8.5-1 .9-1h2.4V2.1L14 2c-3.6 0-4.4 2.7-4.4 4.4v2.1H7v4h2.6V22H14v-9.5h3l.4-4z",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/northpoleluggages/",
    path: "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2m0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6m5.300-3.600a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/north-pole-luggages",
    path: "M5 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4M3.300 8.500h3.400V21H3.300zM9 8.500h3.300v1.700c.5-.9 1.700-2 3.600-2 3.800 0 4.500 2.500 4.500 5.700V21H17v-6.300c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@NorthpoleLuggages",
    path: "M22.500 6.800a3 3 0 0 0-2.100-2.100C18.500 4.200 12 4.200 12 4.200s-6.500 0-8.400.5a3 3 0 0 0-2.100 2.100C1 8.700 1 12 1 12s0 3.300.5 5.200a3 3 0 0 0 2.100 2.100c1.9.5 8.4.5 8.400.5s6.500 0 8.400-.5a3 3 0 0 0 2.100-2.100c.5-1.9.5-5.2.5-5.2s0-3.3-.5-5.2M9.800 15.300V8.700l5.700 3.300z",
  },
];

const POLICIES = [
  ["Privacy Policy", "/privacy"],
  ["Refund Policy", "/shipping#returns"],
  ["Return Policy", "/shipping#returns"],
  ["Shipping Policy", "/shipping"],
  ["Terms & Conditions", "/terms"],
];

const CARE = [
  ["Maintenance & Service", "/service"],
  ["Register warranty", "/warranty"],
  ["Clock Room", "/clock-room"],
  ["Find a dealer", "/dealers"],
  ["Customised bags", "/custom-bags"],
  ["Track an order", "/orders"],
];

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white text-sm text-neutral-700">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:grid-cols-2 sm:px-10 lg:grid-cols-[2fr_1fr_1fr_1fr_1.8fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="inline-block">
            <Image src="/north-pole-logo.png" alt="North Pole" width={210} height={80} className="h-auto w-[200px]" />
          </Link>
          <p className="mt-5 max-w-sm leading-relaxed">
            North Pole is the leading manufacturing and trading company of luggage and luggage accessories in India
          </p>
          <address className="mt-4 max-w-sm space-y-3 not-italic leading-relaxed">
            <p>
              Address: Door No.72, 164, Pottakkuzhi Rd, Karukappilly Jn., Elamakkara, Ernakulam, Kerala 682026
            </p>
            <p>
              Phone: <a href="tel:+919995155629" className="hover:text-black">+91 99951 55629</a>
            </p>
            <p>
              Email : <a href="mailto:info@northpoleluggages.com" className="hover:text-black">info@northpoleluggages.com</a>
            </p>
          </address>
          <div className="mt-4 flex gap-4">
            {SOCIALS.map((s) => (
              <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} className="text-neutral-500 hover:text-black">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <LinkColumn title="Policies" links={POLICIES} />
        <LinkColumn title="Shop" links={CATEGORY_LIST.map((c) => [c.name, `/shop?category=${c.slug}`])} />
        <LinkColumn title="Customer care" links={CARE} />
        <div className="sm:col-span-2 lg:col-span-1">
          <FooterNewsletter />
        </div>
      </div>

      <div className="border-t border-neutral-100 bg-neutral-50">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-5 sm:px-10">
          <p className="text-xs text-neutral-700">
            All Rights Reserved &copy; {new Date().getFullYear()} NORTH POLE
            <Link href="/admin" className="ml-4 text-neutral-400 hover:text-black">
              Partner &amp; staff access
            </Link>
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

function LinkColumn({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h4 className="mb-5 text-base font-bold text-neutral-800">{title}</h4>
      <ul className="space-y-3">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="text-neutral-500 transition-colors hover:text-black">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
