// 30-minute home delivery area. Edit this file to change pincodes or add working hours.

/** Kochi city pincodes (682001 - 682042). Add or remove entries to match your delivery area. */
export const EXPRESS_PINCODES = new Set(Array.from({ length: 42 }, (_, i) => String(682001 + i)));

/** Fill in once decided, e.g. "10 AM - 7 PM, Monday to Saturday". Shown to customers when set. */
export const EXPRESS_HOURS = "";

export const EXPRESS_PROMISE = `Home delivery in Kochi city within 30 minutes during working hours${
  EXPRESS_HOURS ? ` (${EXPRESS_HOURS})` : ""
}`;

export type PincodeStatus = "incomplete" | "express" | "standard";

export function checkPincode(value: string): PincodeStatus {
  const pin = value.replace(/\s/g, "");
  if (!/^[1-9]\d{5}$/.test(pin)) return "incomplete";
  return EXPRESS_PINCODES.has(pin) ? "express" : "standard";
}
