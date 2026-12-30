"use client";

import { useMemo, useState } from "react";
import { useNewsletterSubscribers } from "@/hooks/use-newsletter";

export default function AdminNewsletterPage() {
  const { subscribers, ready } = useNewsletterSubscribers();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, search]);

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-12">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold">Newsletter subscribers</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Emails collected from the footer signup form, in signup order.
        </p>
      </header>

      <div className="mb-4">
        <input
          className="input sm:max-w-xs"
          placeholder="Search by email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {ready && filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">No subscribers yet.</p>
        )}
        {filtered.map((s, i) => (
          <div
            key={s.id}
            className={`flex items-center justify-between px-5 py-3 text-sm ${
              i > 0 ? "border-t border-[var(--border)]" : ""
            }`}
          >
            <span>{s.email}</span>
            <span className="text-xs text-[var(--muted)]">
              {new Date(s.createdAt).toLocaleString(undefined, {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
