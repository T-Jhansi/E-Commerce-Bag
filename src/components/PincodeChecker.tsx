"use client";

import { useEffect, useState } from "react";
import { Zap, Truck } from "lucide-react";
import { checkPincode, EXPRESS_PROMISE } from "@/lib/delivery";

const SAVED_KEY = "np_pincode";

/** Result line shared by the product page and checkout. */
export function PincodeResult({ pincode }: { pincode: string }) {
  const status = checkPincode(pincode);
  if (status === "incomplete") return null;
  const express = status === "express";
  const Icon = express ? Zap : Truck;
  return (
    <p role="status" className={`flex items-start gap-2 text-sm font-semibold ${express ? "text-emerald-700" : "text-slate-600"}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{express ? EXPRESS_PROMISE : "Standard delivery in 3-7 business days to this pincode."}</span>
    </p>
  );
}

export function PincodeChecker() {
  const [pincode, setPincode] = useState("");

  useEffect(() => {
    setPincode(window.localStorage.getItem(SAVED_KEY) ?? "");
  }, []);

  function change(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setPincode(digits);
    if (digits.length === 6) window.localStorage.setItem(SAVED_KEY, digits);
  }

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
      <label htmlFor="pincode-check" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
        Check delivery time
      </label>
      <input
        id="pincode-check"
        className="input mb-2 max-w-xs"
        inputMode="numeric"
        autoComplete="postal-code"
        placeholder="Enter your 6-digit pincode"
        value={pincode}
        onChange={(e) => change(e.target.value)}
      />
      <PincodeResult pincode={pincode} />
    </div>
  );
}
