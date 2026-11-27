import { describe, expect, it } from "vitest";
import { convert } from "../scripts/shopify-to-catalog.mjs";
import type { Product } from "@/lib/types";

// Made-up products in Shopify's feed format.
const feed = [
  {
    title: "Nike Kobe 6 Protro 'Court Red'", handle: "nike-kobe-6-protro-court-red", vendor: "Nike", product_type: "Footwear",
    tags: ["Basketball", "Men"], published_at: "2026-11-20T00:00:00+08:00", options: [{ name: "Size" }],
    variants: [
      { option1: "8", price: "10995.00", compare_at_price: "12995.00", available: true, sku: "KB6-RED-8" },
      { option1: "9", price: "10995.00", compare_at_price: "12995.00", available: false, sku: "KB6-RED-9" },
    ],
  },
  {
    title: "adidas Adilette Slides", handle: "adilette", vendor: "adidas", product_type: "Footwear", tags: "Women, Slides",
    published_at: "2025-01-01T00:00:00Z", options: [{ name: "Color" }, { name: "Size" }],
    variants: [
      { option1: "Core Black", option2: "6", price: "1800.00", compare_at_price: null, available: true },
      { option1: "Cloud White", option2: "6", price: "1800.00", compare_at_price: null, available: true },
    ],
  },
  { title: "Store Brand Tee", handle: "tee", vendor: "StoreBrand", product_type: "Apparel", tags: [], options: [{ name: "Size" }], variants: [{ option1: "M", price: "995.00", available: true }] },
  { title: "Kids Hoops Shoe (GS)", handle: "kids", vendor: "Anta", product_type: "Footwear", tags: [], options: [{ name: "Size" }], variants: [{ option1: "5Y", price: "3495.00", available: true }] },
];

const out: Product[] = convert(feed, { now: new Date("2026-11-26"), excludeVendors: ["storebrand"] });
const [kobe, slides, kids] = out;

describe("catalog importer", () => {
  it("keeps facts and skips excluded vendors", () => {
    expect(out.map((p) => p.handle)).toEqual(["nike-kobe-6-protro-court-red", "adilette", "kids"]);
    expect(kobe).toMatchObject({ vendor: "Nike", name: "Kobe 6 Protro 'Court Red'", department: "footwear", category: "performance", model: "Kobe", isNew: true, genders: ["men"] });
  });
  it("converts prices, sale prices and availability", () => {
    const v = kobe.variants[0];
    expect(v).toMatchObject({ color: "Court Red", family: "Red", price: 10995, compareAt: 12995 });
    expect(v.sizes).toEqual([{ size: "8", stock: 5 }, { size: "9", stock: 0 }]);
  });
  it("groups colors into variants and detects slides and gender", () => {
    expect(slides).toMatchObject({ category: "slides-sandals", art: "slide", genders: ["women"], isNew: false });
    expect(slides.variants.map((v) => v.color)).toEqual(["Core Black", "Cloud White"]);
    expect(slides.variants[0].compareAt).toBeUndefined();
  });
  it("puts kids sizes in youth", () => expect(kids).toMatchObject({ genders: ["youth"], ageGroup: "older-kids" }));
  it("never copies descriptions and leaves ratings out", () => {
    for (const p of out) {
      expect(p.description).toMatch(/^Authentic /);
      expect(p.rating).toBeUndefined();
    }
  });
});
