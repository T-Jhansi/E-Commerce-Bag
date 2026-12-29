"use client";

import { NewProductInput, Product } from "./types";
import { SEED_PRODUCTS } from "./mock-products";
import { readJSON, writeJSON, subscribeEvent, isBrowser } from "./persist";

import { CATALOG_PRODUCTS } from "./catalog";
import { apiEnabled, apiFetch } from "./api";

const STORAGE_KEY = "bagco_products_v4";
const PREVIOUS_KEY = "bagco_products_v3";
const EVENT_NAME = "bagco_products_change";

// Brochure products first; the earlier demo products stay but are no longer featured.
const SEED: Product[] = [...CATALOG_PRODUCTS, ...SEED_PRODUCTS.map((p) => ({ ...p, featured: false }))];

// A browser that already holds v3 data keeps its admin edits and just gains the catalogue.
function initialProducts(): Product[] {
  if (!isBrowser()) return SEED;
  try {
    const previous = window.localStorage.getItem(PREVIOUS_KEY);
    if (!previous) return SEED;
    const kept = (JSON.parse(previous) as Product[]).map((p) => ({ ...p, featured: false }));
    return [...CATALOG_PRODUCTS, ...kept];
  } catch {
    return SEED;
  }
}

function readAll(): Product[] {
  return readJSON(STORAGE_KEY, initialProducts());
}

function writeAll(products: Product[]) {
  writeJSON(STORAGE_KEY, products, EVENT_NAME);
}

// With a backend configured, pull the server's catalogue into the local cache.
let productsSynced: Promise<void> | null = null;
export function syncProductsFromApi(force = false): Promise<void> {
  if (!apiEnabled) return Promise.resolve();
  if (!productsSynced || force) {
    productsSynced = apiFetch<Product[]>("/api/products")
      .then((list) => {
        if (list.length) writeAll(list);
      })
      .catch((err) => {
        console.error("Could not load products from API:", err);
        productsSynced = null;
      });
  }
  return productsSynced;
}

// Write-through: the local change is already visible; once the server answers,
// re-sync so ids and any rejected change (e.g. not logged in) are reconciled.
function pushProduct(path: string, method: string, body?: unknown) {
  if (!apiEnabled) return;
  apiFetch(path, { method, body, admin: true })
    .catch((err) => console.error(`API ${method} ${path} failed:`, err))
    .finally(() => syncProductsFromApi(true));
}

export function subscribeProducts(callback: () => void) {
  return subscribeEvent(EVENT_NAME, callback);
}

export function getAllProducts(): Product[] {
  return readAll().sort((a, b) => a.name.localeCompare(b.name));
}

export function getProductBySlug(slug: string): Product | undefined {
  return readAll().find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return readAll().find((p) => p.id === id);
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function nextProductId(existing: Product[]): string {
  const numbers = existing
    .map((p) => parseInt(p.id.replace("BAG-", ""), 10))
    .filter((n) => !Number.isNaN(n));
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `BAG-${String(next).padStart(3, "0")}`;
}

export function createProduct(input: NewProductInput): Product {
  const all = readAll();
  const now = new Date().toISOString();
  let slug = slugify(input.name);
  if (all.some((p) => p.slug === slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  const product: Product = {
    ...input,
    id: nextProductId(all),
    slug,
    createdAt: now,
    updatedAt: now,
  };
  writeAll([product, ...all]);
  pushProduct("/api/products", "POST", product);
  return product;
}

export function updateProduct(
  id: string,
  patch: Partial<NewProductInput>
): Product | undefined {
  const all = readAll();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  const now = new Date().toISOString();
  const updated = { ...all[idx], ...patch, updatedAt: now };
  const next = [...all];
  next[idx] = updated;
  writeAll(next);
  pushProduct(`/api/products/${id}`, "PATCH", patch);
  return updated;
}

export function deleteProduct(id: string) {
  const all = readAll();
  writeAll(all.filter((p) => p.id !== id));
  pushProduct(`/api/products/${id}`, "DELETE");
}

export function adjustStock(id: string, delta: number) {
  const all = readAll();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const next = [...all];
  next[idx] = {
    ...next[idx],
    stock: Math.max(0, next[idx].stock + delta),
    updatedAt: new Date().toISOString(),
  };
  writeAll(next);
}
