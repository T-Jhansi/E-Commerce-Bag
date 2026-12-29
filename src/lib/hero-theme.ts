"use client";

import { useSyncExternalStore } from "react";

// The home-page hero publishes its current backdrop colour so the site header can
// blend into it. null = no hero on screen, header stays white.
export interface HeroTheme {
  bg: string;
  dark: boolean; // true = dark text works on this backdrop
}

const EVENT = "bagco_hero_theme";
let theme: HeroTheme | null = null;

export function setHeroTheme(next: HeroTheme | null) {
  theme = next;
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

export function useHeroTheme(): HeroTheme | null {
  return useSyncExternalStore(subscribe, () => theme, () => null);
}

// Darken (negative) or lighten (positive) a #rrggbb colour by pct percent.
export function shade(hex: string, pct: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct < 0 ? c : 255 - c))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}
