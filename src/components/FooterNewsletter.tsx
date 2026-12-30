"use client";

import { useState } from "react";
import { subscribeToNewsletter } from "@/lib/newsletter-store";

export function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await subscribeToNewsletter(email);
      setSubscribed(true);
    } catch {
      setError("Could not subscribe right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h4 className="mb-5 text-base font-bold text-neutral-800">Our newsletter</h4>
      <p className="mb-5 text-sm text-neutral-700">Join our list and get 15% off your first purchase!</p>

      {subscribed ? (
        <p role="status" className="text-sm font-semibold text-emerald-700">Thank you, you&apos;re on the list!</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex items-center gap-3 border-b-2 border-black pb-2">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="Your email address"
              aria-label="Your email address"
              className="min-w-0 flex-1 bg-transparent text-sm text-black outline-none placeholder:text-neutral-400"
            />
            <button
              type="submit"
              disabled={submitting}
              className="text-sm font-semibold text-neutral-500 hover:text-black disabled:opacity-60"
            >
              {submitting ? "Subscribing…" : "Subscribe"}
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
        </form>
      )}

      <p className="mt-3 text-xs text-neutral-800">*Don&apos;t worry we don&apos;t spam</p>
    </div>
  );
}
