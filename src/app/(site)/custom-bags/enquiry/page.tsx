"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { submitOemEnquiry } from "@/lib/enquiry-store";

const REQUIREMENT_TYPES = [
  "Corporate",
  "Events & Promotions",
  "Schools & Institutions",
  "Retail & Private Label",
  "Sports & Fitness",
  "Other",
];
const BAG_TYPES = ["Backpacks", "Travel Bags", "Laptop Bags", "Totes & Slings", "Duffels", "Accessories", "Other"];
const QUANTITIES = ["Below 100 bags", "100–500 bags", "500–1,000 bags", "1,000–5,000 bags", "Above 5,000 bags", "Not decided"];
const CUSTOMISATIONS = [
  "Custom Sizes & Dimensions",
  "Custom Colours",
  "Logo & Branding",
  "Material Selection",
  "Custom Compartments & Features",
  "All-Over Custom Design",
  "Private Label Branding",
];

const field =
  "mt-2 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-black focus:ring-2 focus:ring-[#fdcf00]";
const label = "block text-sm font-semibold text-neutral-800";

export default function EnquiryPage() {
  const [selected, setSelected] = useState<string[]>(["Custom Colours", "Logo & Branding"]);
  const [files, setFiles] = useState<File[]>([]);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (c: string) => setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const f = new FormData(e.currentTarget);
      const enquiry = await submitOemEnquiry({
        fullName: String(f.get("fullName")).trim(),
        company: String(f.get("company")).trim(),
        email: String(f.get("email")).trim(),
        phone: String(f.get("phone")).trim(),
        requirementType: String(f.get("requirementType")),
        bagType: String(f.get("bagType")),
        quantity: String(f.get("quantity")),
        customisations: selected,
        details: String(f.get("details")).trim(),
        files: files.map((x) => x.name),
      });
      setDoneId(enquiry.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("We couldn't submit your enquiry. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneId) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-20 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#fdcf00]" />
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Thank you! Enquiry received.</h1>
        <p className="mt-3 text-neutral-600">
          Your enquiry ID is <strong className="text-black">{doneId}</strong>. Our team will get back to you shortly.
        </p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-black px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white">
          Back to home
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
      <Link href="/custom-bags" className="text-sm text-neutral-500 hover:text-black">
        ← Custom bags
      </Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">North Pole OEM</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">Let&apos;s Create Something Custom!</h1>
      <p className="mt-4 text-base text-neutral-600 sm:text-lg">
        Tell us your requirements. Our team will help you create bags that match your brand, purpose and specifications.
      </p>

      <form onSubmit={onSubmit} className="mt-10 space-y-10">
        <section>
          <h2 className="text-lg font-extrabold">Contact Information</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="fullName">Full Name *</label>
              <input id="fullName" name="fullName" required className={field} />
            </div>
            <div>
              <label className={label} htmlFor="company">Company / Organisation Name *</label>
              <input id="company" name="company" required className={field} />
            </div>
            <div>
              <label className={label} htmlFor="email">Business Email *</label>
              <input id="email" name="email" type="email" required className={field} />
            </div>
            <div>
              <label className={label} htmlFor="phone">Contact Number *</label>
              <input id="phone" name="phone" type="tel" required pattern="[0-9+\-\s]{8,15}" className={field} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-extrabold">Your Requirement</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="requirementType">Type of Requirement *</label>
              <select id="requirementType" name="requirementType" required defaultValue="Corporate" className={field}>
                {REQUIREMENT_TYPES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="bagType">Bag Type *</label>
              <select id="bagType" name="bagType" required defaultValue="Backpacks" className={field}>
                {BAG_TYPES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="quantity">Estimated Order Quantity *</label>
              <select id="quantity" name="quantity" required defaultValue={QUANTITIES[0]} className={field}>
                {QUANTITIES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-extrabold">Customisation Requirements</h2>
          <p className="mt-1 text-sm text-neutral-500">Select all that apply.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CUSTOMISATIONS.map((c) => (
              <label key={c} className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium hover:border-black">
                <input type="checkbox" checked={selected.includes(c)} onChange={() => toggle(c)} className="h-4 w-4 accent-black" />
                {c}
              </label>
            ))}
          </div>

          <label className={`${label} mt-6`} htmlFor="details">Tell us more about your requirements</label>
          <textarea id="details" name="details" rows={5} className={field} />

          <p className={`${label} mt-6`}>Upload Reference Design</p>
          <p className="text-xs text-neutral-500">Attach reference images, logos or design files.</p>
          <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-neutral-300 px-4 py-5 text-sm text-neutral-600 hover:border-black">
            <Upload className="h-5 w-5" />
            <span>{files.length ? files.map((f) => f.name).join(", ") : "Choose files"}</span>
            <input
              type="file"
              multiple
              accept="image/*,.pdf,.ai,.psd,.svg,.zip"
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </label>
        </section>

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-black px-10 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Enquiry"}
        </button>
      </form>
    </main>
  );
}
