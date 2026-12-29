"use client";

import { useMemo, useState } from "react";
import { useEnquiries } from "@/hooks/use-enquiries";

export default function AdminEnquiriesPage() {
  const { enquiries, ready } = useEnquiries();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter(
      (e) =>
        e.id.toLowerCase().includes(q) ||
        e.fullName.toLowerCase().includes(q) ||
        e.company.toLowerCase().includes(q) ||
        e.phone.includes(q) ||
        e.email.toLowerCase().includes(q)
    );
  }, [enquiries, search]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold">Custom bag enquiries</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          OEM / bulk-order requests submitted from the custom bags enquiry form.
        </p>
      </header>

      <div className="mb-4">
        <input
          className="input sm:max-w-xs"
          placeholder="Search by name, company, phone or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {ready && filtered.length === 0 && (
          <p className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            No enquiries yet.
          </p>
        )}
        {filtered.map((e) => (
          <article key={e.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-display text-lg font-semibold">{e.fullName}</p>
                <p className="text-sm text-[var(--muted)]">{e.company}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-leather">{e.id}</p>
                <p className="text-xs text-[var(--muted)]">
                  {new Date(e.createdAt).toLocaleString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <p>
                <span className="text-[var(--muted)]">Contact: </span>
                {e.phone} &middot; {e.email}
              </p>
              <p>
                <span className="text-[var(--muted)]">Requirement: </span>
                {e.requirementType} &middot; {e.bagType} &middot; {e.quantity}
              </p>
            </div>

            {e.customisations.length > 0 && (
              <p className="mt-3 text-sm">
                <span className="text-[var(--muted)]">Customisations: </span>
                {e.customisations.join(", ")}
              </p>
            )}

            {e.details && <p className="mt-3 text-sm">{e.details}</p>}

            {e.files.length > 0 && (
              <p className="mt-3 text-xs text-[var(--muted)]">
                Reference files (names only, not uploaded): {e.files.join(", ")}
              </p>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
