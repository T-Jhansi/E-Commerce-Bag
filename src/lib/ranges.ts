import { Product } from "./types";

/** One entry per size range (its smallest, cheapest size) so listings aren't flooded with sizes. */
export function collapseRanges(products: Product[]): Product[] {
  const best = new Map<string, Product>();
  for (const p of products) {
    if (!p.group) continue;
    const current = best.get(p.group);
    if (!current || p.price < current.price) best.set(p.group, p);
  }
  return products.filter((p) => !p.group || best.get(p.group) === p);
}
