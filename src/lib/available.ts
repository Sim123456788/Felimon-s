/** Whether a store link currently leads to at least one product. Menus and sections hide the ones that don't. */
import productsJson from "@/data/products.json";
import { applyFilters, parseFilters, searchProducts } from "./catalog";
import { getCollection } from "./collections";
import type { Product } from "./types";

const catalog = productsJson as unknown as Product[];

export function hasProducts(href: string): boolean {
  const url = new URL(href, "http://store");
  if (url.pathname === "/search") return searchProducts(catalog, url.searchParams.get("q") ?? "").length > 0;
  const slug = url.pathname.match(/^\/collections\/([^/]+)$/)?.[1];
  if (!slug) return true;
  const collection = getCollection(slug);
  return Boolean(collection) && applyFilters(catalog.filter(collection!.match), parseFilters(url.searchParams)).length > 0;
}
