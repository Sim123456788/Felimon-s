import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { photoCredit } from "@/lib/credits";
import { applyFilters, parseFilters, POPULAR_SEARCHES, searchProducts } from "@/lib/catalog";
import { COLLECTIONS } from "@/lib/collections";
import { getProducts } from "@/lib/data";
import { formatPeso } from "@/lib/format";
import { NAV } from "@/lib/nav";
import { priceCart } from "@/lib/pricing";
import { isOnSale, isSoldOut, maxDiscount, minPrice } from "@/lib/product";
import type { CartLine } from "@/lib/types";

const products = await getProducts();
const filter = (query: string) => applyFilters(products, parseFilters(new URLSearchParams(query)));

const line = (patch: Partial<CartLine> = {}): CartLine => ({
  id: "x", handle: "x", vendor: "Nike", name: "Shoe", color: "White", size: "9", art: "low", hex: "#fff", accent: "#000",
  department: "footwear", category: "lifestyle", price: 2000, qty: 1, max: 5, ...patch,
});
const during = new Date("2026-11-26");

describe("catalog data", () => {
  it("has unique handles", () => expect(new Set(products.map((p) => p.handle)).size).toBe(products.length));
  it("lists only real products, with no invented ratings or discounts", () => {
    for (const p of products) expect(p.sku === "FLM-GIFT" || p.sku.startsWith("FLM-3"), p.handle).toBe(true);
    for (const p of products.filter((x) => x.department !== "gift-cards")) {
      expect(p.rating, p.handle).toBeUndefined();
      expect(isOnSale(p), p.handle).toBe(false);
      expect(isSoldOut(p), p.handle).toBe(false);
    }
  });
  it("keeps non-gift prices inside the store range", () => {
    const prices = products.filter((p) => p.department !== "gift-cards").flatMap((p) => p.variants.map((v) => v.price));
    expect(Math.min(...prices)).toBeGreaterThanOrEqual(1299);
    expect(Math.max(...prices)).toBeLessThanOrEqual(12990);
  });
});

describe("product photos", () => {
  const photos = products.flatMap((p) => p.variants.map((v) => v.image)).filter((x): x is string => Boolean(x));
  it("has a file and a licence credit for every photo", () => {
    expect(photos.length).toBeGreaterThan(0);
    for (const image of photos) {
      expect(existsSync(`public${image}`), image).toBe(true);
      expect(photoCredit(image)?.license, image).toBeTruthy();
    }
  });
});

describe("filters", () => {
  it("formats pesos", () => expect(formatPeso(5495)).toBe("₱5,495"));
  it("filters by brand and size together on one variant", () => {
    const out = filter("brand=nike&size=9");
    expect(out.length).toBeGreaterThan(0);
    for (const p of out) {
      expect(p.vendor).toBe("Nike");
      expect(p.variants.some((v) => v.sizes.some((s) => s.size === "9" && s.stock > 0))).toBe(true);
    }
  });
  it("sorts by price", () => {
    const prices = filter("sort=price-asc").map(minPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
  it("limits discount filters", () => {
    for (const p of filter("discount=30")) expect(maxDiscount(p)).toBeLessThanOrEqual(30);
  });
  it("ignores junk numbers", () => expect(filter("max=abc")).toHaveLength(products.length));
  it("returns results for every navigation link", () => {
    const hrefs = NAV.flatMap((n) => n.columns?.flatMap((c) => [c.href, ...c.links.map((l) => l.href)]) ?? [n.href]);
    for (const href of hrefs.filter((h) => h.startsWith("/collections/"))) {
      const url = new URL(href, "http://x");
      const collection = COLLECTIONS.find((c) => c.slug === url.pathname.split("/")[2]);
      expect(collection, href).toBeDefined();
      const out = applyFilters(products.filter(collection!.match), parseFilters(url.searchParams));
      expect(out.length, href).toBeGreaterThan(0);
    }
  });
});

describe("search", () => {
  it.each([...POPULAR_SEARCHES, "550", "retro running"])("finds %s", (q) => {
    expect(searchProducts(products, q).length).toBeGreaterThan(0);
  });
  it("returns nothing for blank or unknown queries", () => {
    expect(searchProducts(products, "  ")).toEqual([]);
    expect(searchProducts(products, "zzzz")).toEqual([]);
  });
});

describe("cart pricing", () => {
  it("charges delivery under the threshold and reports the gap", () => {
    const t = priceCart([line({ price: 3800 })], { member: false, now: during });
    expect(t.shipping).toBe(150);
    expect(t.remainingForFreeShipping).toBe(1200);
    expect(t.total).toBe(3950);
  });
  it("gives free standard delivery at the threshold but still charges express", () => {
    expect(priceCart([line({ price: 5000 })], { member: false, now: during }).shipping).toBe(0);
    expect(priceCart([line({ price: 5000 })], { member: false, now: during }, "express").shipping).toBe(300);
  });
  it("applies the member discount to full-priced items only", () => {
    const t = priceCart([line(), line({ id: "y", price: 1000, compareAt: 2000 })], { member: true, now: during });
    expect(t.discount).toBe(200);
  });
  it("never stacks offers", () => {
    const slides = line({ category: "slides-sandals", qty: 2 });
    expect(priceCart([slides], { member: true, code: "WELCOME10", now: during }).discount).toBe(800);
  });
  it("ends the slide deal after its end date", () => {
    const slides = line({ category: "slides-sandals", qty: 2 });
    expect(priceCart([slides], { member: false, now: new Date("2027-02-01") }).discount).toBe(0);
  });
  it("does not discount or ship gift cards", () => {
    const t = priceCart([line({ department: "gift-cards", category: "gift-cards", price: 5000 })], { member: true, now: during });
    expect(t).toMatchObject({ discount: 0, shipping: 0, total: 5000, needsShipping: false });
  });
});
