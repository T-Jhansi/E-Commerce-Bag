"use client";

import { readJSON, writeJSON } from "./persist";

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
  /** Names of attached reference files (file contents are not stored in the browser). */
  files: string[];
}

export interface OemEnquiry extends OemEnquiryInput {
  id: string;
  createdAt: string;
}

export function submitOemEnquiry(input: OemEnquiryInput): OemEnquiry {
  const all = readJSON<OemEnquiry[]>(STORAGE_KEY, []);
  const numbers = all.map((e) => parseInt(e.id.replace("OEM-", ""), 10)).filter((n) => !Number.isNaN(n));
  const enquiry: OemEnquiry = {
    id: `OEM-${(numbers.length ? Math.max(...numbers) : 1000) + 1}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  writeJSON(STORAGE_KEY, [enquiry, ...all], EVENT_NAME);
  return enquiry;
}
