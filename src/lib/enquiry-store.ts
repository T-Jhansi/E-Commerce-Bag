"use client";

import { readJSON, writeJSON, subscribeEvent } from "./persist";
import { apiEnabled, apiFetch } from "./api";

const STORAGE_KEY = "northpole_oem_enquiries_v1";
const EVENT_NAME = "northpole_oem_enquiries_change";

export interface OemEnquiryInput {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  requirementType: string;
  bagType: string;
  quantity: string;
  customisations: string[];
  details: string;
  /** Names of attached reference files (file contents are not stored anywhere yet). */
  files: string[];
}

export interface OemEnquiry extends OemEnquiryInput {
  id: string;
  createdAt: string;
}

function readAll(): OemEnquiry[] {
  return readJSON<OemEnquiry[]>(STORAGE_KEY, []);
}

function upsert(enquiry: OemEnquiry) {
  const all = readAll().filter((e) => e.id !== enquiry.id);
  writeJSON(STORAGE_KEY, [enquiry, ...all], EVENT_NAME);
}

// Submits to the real backend when one is configured (NEXT_PUBLIC_API_URL),
// so the enquiry actually reaches the team instead of sitting only in the
// submitter's own browser. Without a backend configured, falls back to the
// local-only demo behaviour.
export async function submitOemEnquiry(input: OemEnquiryInput): Promise<OemEnquiry> {
  if (apiEnabled) {
    const enquiry = await apiFetch<OemEnquiry>("/api/enquiries", { method: "POST", body: input });
    upsert(enquiry);
    return enquiry;
  }
  const all = readAll();
  const numbers = all.map((e) => parseInt(e.id.replace("OEM-", ""), 10)).filter((n) => !Number.isNaN(n));
  const enquiry: OemEnquiry = {
    id: `OEM-${(numbers.length ? Math.max(...numbers) : 1000) + 1}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  upsert(enquiry);
  return enquiry;
}

// Admin: load every enquiry from the server.
export async function syncEnquiriesFromApi() {
  if (!apiEnabled) return;
  try {
    const items = await apiFetch<OemEnquiry[]>("/api/enquiries", { admin: true });
    writeJSON(STORAGE_KEY, items, EVENT_NAME);
  } catch (err) {
    console.error("Could not load enquiries from API:", err);
  }
}

export function subscribeEnquiries(callback: () => void) {
  return subscribeEvent(EVENT_NAME, callback);
}

export function getAllEnquiries(): OemEnquiry[] {
  return readAll().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
