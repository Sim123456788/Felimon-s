import productsJson from "@/data/products.json";
import { brandSlug } from "./catalog";
import { isOnSale } from "./product";
import type { Product } from "./types";

/** Every brand with at least one product, alphabetical. */
export const BRANDS = [...new Set((productsJson as unknown as Product[]).filter((p) => p.department !== "gift-cards").map((p) => p.vendor))]
  .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

export interface Collection {
  slug: string;
  title: string;
  intro: string;
  match: (p: Product) => boolean;
}

const gender = (g: Product["genders"][number]) => (p: Product) => p.genders.includes(g) && p.department !== "gift-cards";

const base: Collection[] = [
  { slug: "all", title: "All Products", intro: "Every pair and piece in the store.", match: () => true },
  { slug: "men", title: "Men", intro: "Everyday sneakers and performance pairs for men.", match: gender("men") },
  { slug: "women", title: "Women", intro: "Everyday favorites and performance pairs for women.", match: gender("women") },
  { slug: "youth", title: "Youth", intro: "Comfortable, durable pairs for older kids, younger kids and toddlers.", match: gender("youth") },
  { slug: "new-arrivals", title: "New Arrivals", intro: "Fresh on the shelves. Get your size early.", match: (p) => p.isNew },
  { slug: "sale", title: "Sale", intro: "Honest prices, made even better. While stocks last.", match: isOnSale },
  { slug: "basketball", title: "Basketball Essentials", intro: "Grip, support and bounce for your next run.", match: (p) => p.tags.includes("basketball") || p.category === "jerseys" },
  { slug: "lifestyle", title: "Lifestyle", intro: "Easy pairs that go with everything.", match: (p) => p.category === "lifestyle" },
  { slug: "performance", title: "Performance", intro: "Built for trails, rough roads and active days.", match: (p) => p.category === "performance" },
  { slug: "slides-sandals", title: "Slides & Sandals", intro: "Slip on and go. Buy 2 slides and save 20%.", match: (p) => p.category === "slides-sandals" },
  { slug: "retro-classics", title: "Retro Classics", intro: "Throwback shapes that never left.", match: (p) => Boolean(p.model) || p.tags.includes("retro running") },
  { slug: "apparel", title: "Apparel", intro: "Tops, jerseys, jackets, shorts and pants.", match: (p) => p.department === "apparel" },
  { slug: "accessories", title: "Accessories", intro: "Headwear, socks, bags and sneaker care.", match: (p) => p.department === "accessories" },
];

export const COLLECTIONS: Collection[] = [
  ...base,
  ...BRANDS.map((b) => ({
    slug: brandSlug(b),
    title: b,
    intro: `Shop ${b} pairs available at Felimon’s.`,
    match: (p: Product) => p.vendor === b,
  })),
];

export const getCollection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);
