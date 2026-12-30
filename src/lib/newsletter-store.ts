"use client";

import { readJSON, writeJSON, subscribeEvent } from "./persist";
import { apiEnabled, apiFetch } from "./api";

const STORAGE_KEY = "northpole_newsletter_subscribers_v1";
const EVENT_NAME = "northpole_newsletter_subscribers_change";

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

function readAll(): NewsletterSubscriber[] {
  return readJSON<NewsletterSubscriber[]>(STORAGE_KEY, []);
}

function upsert(sub: NewsletterSubscriber) {
  const all = readAll().filter((s) => s.id !== sub.id);
  writeJSON(STORAGE_KEY, [sub, ...all], EVENT_NAME);
}

// Submits to the real backend when one is configured (NEXT_PUBLIC_API_URL),
// so a signup actually reaches the team instead of only flashing a success
// message in the visitor's own browser. Without a backend configured, falls
// back to the local-only demo behaviour.
export async function subscribeToNewsletter(email: string): Promise<NewsletterSubscriber> {
  if (apiEnabled) {
    const sub = await apiFetch<NewsletterSubscriber>("/api/newsletter", { method: "POST", body: { email } });
    upsert(sub);
    return sub;
  }
  const all = readAll();
  const existing = all.find((s) => s.email.toLowerCase() === email.toLowerCase());
  if (existing) return existing;
  const numbers = all.map((s) => parseInt(s.id.replace("NL-", ""), 10)).filter((n) => !Number.isNaN(n));
  const sub: NewsletterSubscriber = {
    id: `NL-${(numbers.length ? Math.max(...numbers) : 1000) + 1}`,
    email: email.toLowerCase(),
    createdAt: new Date().toISOString(),
  };
  upsert(sub);
  return sub;
}

// Admin: load every subscriber from the server.
export async function syncNewsletterFromApi() {
  if (!apiEnabled) return;
  try {
    const items = await apiFetch<NewsletterSubscriber[]>("/api/newsletter", { admin: true });
    writeJSON(STORAGE_KEY, items, EVENT_NAME);
  } catch (err) {
    console.error("Could not load newsletter subscribers from API:", err);
  }
}

export function subscribeNewsletterChanges(callback: () => void) {
  return subscribeEvent(EVENT_NAME, callback);
}

export function getAllSubscribers(): NewsletterSubscriber[] {
  return readAll().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
