/**
 * Data-access layer. The UI only reads the catalog through these async functions,
 * so swapping the JSON for Shopify, Supabase or Medusa happens in this file.
 */
import productsJson from "@/data/products.json";
import { applyFilters, parseFilters, searchProducts, type Filters } from "./catalog";
import type { Product } from "./types";

const catalog = productsJson as unknown as Product[];

export async function getProducts(filters?: Partial<Filters>): Promise<Product[]> {
  if (!filters) return catalog;
  return applyFilters(catalog, { ...parseFilters(new URLSearchParams()), ...filters });
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  return catalog.find((p) => p.handle === handle);
}

export async function search(query: string): Promise<Product[]> {
  return searchProducts(catalog, query);
}
