/** Pure filtering, sorting and search. Shared by the data layer and the listing UI. */
import { isLowStock, isOnSale, maxDiscount, minPrice, totalStock, variantStock } from "./product";
import type { Product } from "./types";

export const PAGE_SIZE = 24;

export const POPULAR_SEARCHES = ["Air Force 1", "Samba", "XT-6", "Gazelle", "Trail running"];

export const SORTS = [
  ["featured", "Featured"],
  ["best", "Best selling"],
  ["newest", "Newest"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
] as const;

export interface Filters {
  category: string[];
  brand: string[];
  size: string[];
  color: string[];
  gender?: string;
  age?: string;
  model?: string;
  min?: number;
  max?: number;
  /** "Up to N% off": discounted, by no more than N percent. */
  discount?: number;
  sale: boolean;
  instock: boolean;
  last: boolean;
  sort: string;
}

const list = (q: URLSearchParams, key: string) => (q.get(key) ?? "").split(",").filter(Boolean);
const num = (q: URLSearchParams, key: string) => {
  const raw = q.get(key);
  const n = Number(raw);
  return raw && Number.isFinite(n) ? n : undefined;
};

export function parseFilters(q: URLSearchParams): Filters {
  return {
    category: list(q, "category"),
    brand: list(q, "brand"),
    size: list(q, "size"),
    color: list(q, "color"),
    gender: q.get("gender") ?? undefined,
    age: q.get("age") ?? undefined,
    model: q.get("model") ?? undefined,
    min: num(q, "min"),
    max: num(q, "max"),
    discount: num(q, "discount"),
    sale: q.get("sale") === "1",
    instock: q.get("instock") === "1",
    last: q.get("last") === "1",
    sort: q.get("sort") ?? "featured",
  };
}

export const brandSlug = (b: string) => b.toLowerCase().replace(/\s+/g, "-");

export function applyFilters(products: Product[], f: Filters): Product[] {
  const out = products.filter((p) => {
    if (f.gender && !p.genders.includes(f.gender as Product["genders"][number])) return false;
    if (f.age && p.ageGroup !== f.age) return false;
    if (f.model && p.model !== f.model) return false;
    // "apparel" and "accessories" match a whole department; other values match a category.
    if (f.category.length && !f.category.some((c) => c === p.category || c === p.department)) return false;
    if (f.brand.length && !f.brand.includes(brandSlug(p.vendor))) return false;
    if (f.sale && !isOnSale(p)) return false;
    if (f.instock && totalStock(p) === 0) return false;
    if (f.last && !isLowStock(p)) return false;
    if (f.discount !== undefined && (!isOnSale(p) || maxDiscount(p) > f.discount)) return false;
    // Colour, size, price and stock must all be satisfied by the same variant.
    return p.variants.some(
      (v) =>
        (!f.color.length || f.color.includes(v.family)) &&
        (!f.size.length || v.sizes.some((s) => f.size.includes(s.size) && s.stock > 0)) &&
        (f.min === undefined || v.price >= f.min) &&
        (f.max === undefined || v.price <= f.max) &&
        (!f.instock || variantStock(v) > 0),
    );
  });
  return sortProducts(out, f.sort);
}

export function sortProducts(products: Product[], sort: string): Product[] {
  const by: Record<string, (a: Product, b: Product) => number> = {
    // Featured: in-stock first, then new arrivals, then popularity.
    featured: (a, b) =>
      Number(totalStock(b) > 0) - Number(totalStock(a) > 0) || Number(b.isNew) - Number(a.isNew) || b.sold - a.sold,
    best: (a, b) => b.sold - a.sold,
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    "price-asc": (a, b) => minPrice(a) - minPrice(b),
    "price-desc": (a, b) => minPrice(b) - minPrice(a),
  };
  return [...products].sort(by[sort] ?? by.featured);
}

const stem = (w: string) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);
const tokens = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(stem);

/** Every query word must prefix-match some word on the product. */
export function searchProducts(products: Product[], query: string): Product[] {
  const words = tokens(query);
  if (!words.length) return [];
  const phrase = query.trim().toLowerCase();
  return products
    .map((p) => {
      const hay = tokens(
        [p.vendor, p.name, p.category, p.department, p.model, ...p.tags, ...p.genders, ...p.variants.map((v) => v.color)].join(" "),
      );
      if (!words.every((w) => hay.some((h) => h.startsWith(w)))) return null;
      const exact = p.model?.toLowerCase() === phrase || p.tags.includes(phrase) ? 1000 : 0;
      const inName = tokens(`${p.vendor} ${p.name}`).filter((h) => words.some((w) => h.startsWith(w))).length * 100;
      return { p, score: exact + inName + p.sold / 10 };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
