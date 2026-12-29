import { ProductCategory } from "./types";

export interface SubcategoryMeta {
  slug: string;
  label: string;
}

export interface CategoryMeta {
  id: ProductCategory;
  slug: string;
  name: string;
  highlight: string;
  description: string;
  image: string;
  /** Optional portrait artwork for the large "Trending right now" cards (falls back to `image`). */
  cardImage?: string;
  subcategories: SubcategoryMeta[];
}

export const CATEGORY_META: Record<ProductCategory, CategoryMeta> = {
  Backpacks: {
    id: "Backpacks",
    slug: "backpacks",
    name: "Backpacks",
    highlight: "Daily Carry",
    description: "Ergonomic air-mesh systems and tear-resistant ballistic fabrics for commutes and campus.",
    image: "/products/backpacks.jpg",
    cardImage: "/categories/backpacks-red-yellow.jpg",
    subcategories: [
      { slug: "laptop-commuter-packs", label: "Laptop & commuter packs" },
      { slug: "everyday-daypacks", label: "Everyday daypacks" },
      { slug: "water-resistant-series", label: "Water-resistant series" },
      { slug: "rucksacks", label: "Rucksacks" },
      { slug: "girls-backpacks", label: "Girls backpacks" },
      { slug: "mini-backpacks", label: "Mini backpacks" },
      { slug: "kids-bags", label: "Kids bags" },
    ],
  },
  Travel: {
    id: "Travel",
    slug: "travel",
    name: "Travel",
    highlight: "Go the Distance",
    description: "Duffels and trolleys built for weekend trips, treks, and international gates.",
    image: "/products/travel.jpg",
    cardImage: "/categories/travel-luggage.jpg",
    subcategories: [
      { slug: "trolley-bags", label: "Trolley bags" },
      { slug: "weekender-duffels", label: "Duffels & air bags" },
      { slug: "hard-shell-trolleys", label: "Hard-shell trolleys" },
      { slug: "expedition-luggage", label: "Expedition luggage" },
    ],
  },
  "Laptop Bags": {
    id: "Laptop Bags",
    slug: "laptop-bags",
    name: "Laptop Bags",
    highlight: "Boardroom Grade",
    description: "Drop-safe laptop compartments in messenger and sleeve formats for work on the move.",
    image: "/products/laptop-bags.jpg",
    cardImage: "/categories/laptop-bags-black.jpg",
    subcategories: [
      { slug: "messenger-bags", label: "Messenger bags" },
      { slug: "briefcases", label: "Briefcases" },
      { slug: "slim-sleeves", label: "Slim sleeves" },
      { slug: "commuter-totes", label: "Commuter totes" },
    ],
  },
  Totes: {
    id: "Totes",
    slug: "totes",
    name: "Totes & Slings",
    highlight: "Everyday Essential",
    description: "Heavyweight canvas totes reinforced at every stress point for daily errands.",
    image: "/products/totes.jpg",
    subcategories: [
      { slug: "vanity-bags", label: "Vanity bags" },
      { slug: "sling-bags", label: "Sling bags" },
      { slug: "weekender-totes", label: "Weekender totes" },
      { slug: "market-totes", label: "Market totes" },
      { slug: "foldable-totes", label: "Foldable totes" },
    ],
  },
  Accessories: {
    id: "Accessories",
    slug: "accessories",
    name: "Accessories",
    highlight: "Finishing Touches",
    description: "Luggage tags, organizers, and small leather goods to round out your kit.",
    image: "/products/accessories.jpg",
    subcategories: [
      { slug: "luggage-tags", label: "Luggage tags" },
      { slug: "leather-goods", label: "Leather goods" },
      { slug: "travel-essentials", label: "Travel essentials" },
    ],
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORY_META);

export function categoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORY_LIST.find((c) => c.slug === slug);
}
