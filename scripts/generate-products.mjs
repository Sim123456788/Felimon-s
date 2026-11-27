// Generates the deterministic mock catalog at src/data/products.json.
import { existsSync, writeFileSync } from "node:fs";
import { BESTSELLERS, PRICES_CHECKED } from "./bestsellers.mjs";

let seed = 22;
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));

// name: [body, accent, filter family]
const COLORS = {
  "Triple White": ["#f4f4f1", "#cfcdc6", "White"],
  "Core Black": ["#1c1c1f", "#6b6b73", "Black"],
  "Court Red": ["#b3261e", "#f4f4f1", "Red"],
  "Royal Blue": ["#2349a8", "#f4f4f1", "Blue"],
  "Midnight Navy": ["#1b2440", "#c9a24b", "Blue"],
  "Forest Green": ["#275c43", "#efe6d2", "Green"],
  "Sail Gum": ["#e9dfc8", "#a8743d", "Beige"],
  "Cool Grey": ["#9a9ca1", "#e7e7e4", "Grey"],
  "Blush Pink": ["#e8a9b4", "#ffffff", "Pink"],
  "Sunset Orange": ["#e0702a", "#1c1c1f", "Orange"],
  "Lilac Mist": ["#9c85c4", "#ffffff", "Purple"],
  "Gold Rush": ["#c9a24b", "#1c1c1f", "Gold"],
};
const colorNames = Object.keys(COLORS);

// Keeps sale prices on familiar "..95" price points inside the store's price range.
const round95 = (n) => Math.max(1299, Math.round(n / 100) * 100 - 5);

// [vendor, name, gender, category, art, base price, model, tags, ageGroup]
const footwear = [
  ["Nike", "Retro Low-Top Court Sneaker", "men", "lifestyle", "low", 5495, "Air Force 1", []],
  ["Nike", "Vintage Panel Low Sneaker", "men", "lifestyle", "low", 6295, "Dunk Low", []],
  ["Nike", "Elevate Mid Basketball Shoe", "men", "performance", "high", 7495, "", ["basketball"]],
  ["Nike", "Daily Tempo Running Shoe", "men", "performance", "runner", 5995, "", ["running"]],
  ["Jordan", "Heritage High-Top Court Sneaker", "men", "lifestyle", "high", 9995, "Air Jordan 1", ["basketball", "jordan 1"]],
  ["Jordan", "Heritage Low Court Sneaker", "men", "lifestyle", "low", 7295, "Air Jordan 1", ["jordan 1"]],
  ["Jordan", "Flight Isolation Basketball Shoe", "men", "performance", "high", 8495, "", ["basketball"]],
  ["adidas", "Terrace Suede Low Sneaker", "men", "lifestyle", "low", 5800, "Samba", []],
  ["adidas", "Gum Sole Indoor Sneaker", "men", "lifestyle", "low", 5300, "Gazelle", []],
  ["adidas", "Quickstep Guard Basketball Shoe", "men", "performance", "high", 6500, "", ["basketball"]],
  ["New Balance", "Retro 80s Court Sneaker", "men", "lifestyle", "low", 7995, "550", []],
  ["New Balance", "Cushioned Road Runner", "men", "performance", "runner", 8995, "", ["running"]],
  ["Puma", "Hardwood Control Basketball Shoe", "men", "performance", "high", 6200, "", ["basketball"]],
  ["Converse", "Canvas High-Top Classic", "men", "lifestyle", "high", 3290, "Chuck 70", []],
  ["Vans", "Side Stripe Skate Low", "men", "lifestyle", "low", 3998, "Old Skool", []],
  ["ASICS", "Gel Cushion Running Shoe", "men", "performance", "runner", 7490, "", ["running"]],
  ["Under Armour", "Charged Trainer", "men", "performance", "runner", 4295, "", ["training", "running"]],
  ["Anta", "Shockstep Basketball Shoe", "men", "performance", "high", 4995, "", ["basketball"]],
  ["Anta", "Fast Break Low Basketball Shoe", "men", "performance", "low", 4595, "", ["basketball"]],
  ["Skechers", "Easy Walk Slip-On", "men", "lifestyle", "runner", 3495, "", ["walking"]],
  ["Crocs", "Classic Comfort Clog", "men", "slides-sandals", "slide", 2995, "", ["clog", "slides"]],
  ["Nike", "Pool Day Slide", "men", "slides-sandals", "slide", 1795, "", ["slides"]],
  ["adidas", "Three Band Comfort Slide", "men", "slides-sandals", "slide", 1600, "", ["slides"]],
  ["Jordan", "Recovery Cushion Slide", "men", "slides-sandals", "slide", 2495, "", ["slides"]],
  ["Nike", "Cloudline Women's Court Sneaker", "women", "lifestyle", "low", 5495, "Air Force 1", []],
  ["Nike", "Studio Flex Trainer", "women", "performance", "runner", 4795, "", ["training"]],
  ["Nike", "Ace Playmaker Basketball Shoe", "women", "performance", "low", 7595, "", ["basketball"]],
  ["Nike", "Two-Tone Retro Low", "women", "lifestyle", "low", 6295, "Dunk Low", []],
  ["adidas", "Soft Suede Terrace Sneaker", "women", "lifestyle", "low", 5800, "Samba", []],
  ["adidas", "Pastel Indoor Low", "women", "lifestyle", "low", 5300, "Gazelle", []],
  ["New Balance", "Weekend Retro Runner", "women", "lifestyle", "runner", 6795, "", ["retro running"]],
  ["New Balance", "Clean Court Low", "women", "lifestyle", "low", 7495, "550", []],
  ["Puma", "Platform Court Sneaker", "women", "lifestyle", "low", 4500, "", []],
  ["Converse", "Platform Canvas High", "women", "lifestyle", "high", 4290, "Chuck 70", []],
  ["Vans", "Canvas Skate Low", "women", "lifestyle", "low", 3798, "Old Skool", []],
  ["ASICS", "Silver Era Retro Runner", "women", "lifestyle", "runner", 6490, "", ["retro running"]],
  ["Skechers", "Cushion Stride Walking Shoe", "women", "performance", "runner", 3795, "", ["walking"]],
  ["Crocs", "Platform Comfort Clog", "women", "slides-sandals", "slide", 3495, "", ["clog", "slides"]],
  ["Puma", "Soft Foam Slide", "women", "slides-sandals", "slide", 1499, "", ["slides"]],
  ["Nike", "Junior Court Low Sneaker", "youth", "lifestyle", "low", 3895, "Air Force 1", ["school shoes"], "older-kids"],
  ["Jordan", "Junior Heritage Mid", "youth", "lifestyle", "high", 5295, "Air Jordan 1", ["jordan 1"], "older-kids"],
  ["adidas", "Junior Hoops Basketball Shoe", "youth", "performance", "high", 3300, "", ["basketball"], "older-kids"],
  ["New Balance", "School Day All-Black Sneaker", "youth", "lifestyle", "low", 3495, "", ["school shoes"], "older-kids"],
  ["Skechers", "School Ready Strap Sneaker", "youth", "lifestyle", "low", 2795, "", ["school shoes"], "younger-kids"],
  ["Nike", "Little Runner Strap Shoe", "youth", "performance", "runner", 2895, "", ["running"], "younger-kids"],
  ["Vans", "Kids Easy Slip Skate Shoe", "youth", "lifestyle", "low", 2298, "Old Skool", ["school shoes"], "younger-kids"],
  ["Converse", "Kids Canvas High-Top", "youth", "lifestyle", "high", 2190, "Chuck 70", [], "younger-kids"],
  ["Crocs", "Kids Splash Clog", "youth", "slides-sandals", "slide", 1995, "", ["clog", "slides"], "younger-kids"],
  ["Nike", "Toddler First Steps Sneaker", "youth", "lifestyle", "low", 2195, "", [], "toddler"],
  ["adidas", "Toddler Play Slide", "youth", "slides-sandals", "slide", 1299, "", ["slides"], "toddler"],
  ["Puma", "Toddler Soft Strap Runner", "youth", "performance", "runner", 1899, "", [], "toddler"],
];

// [vendor, name, genders, department, category, art, price]
const gear = [
  ["Nike", "Everyday Cotton Tee", ["men"], "apparel", "tops", "tee", 1495],
  ["adidas", "Relaxed Everyday Tee", ["women"], "apparel", "tops", "tee", 1400],
  ["Jordan", "Practice Mesh Jersey", ["men"], "apparel", "jerseys", "jersey", 2495],
  ["Anta", "Court Reversible Jersey", ["men", "women", "youth"], "apparel", "jerseys", "jersey", 1595],
  ["Puma", "Lightweight Track Jacket", ["women"], "apparel", "jackets", "jacket", 3500],
  ["Under Armour", "Fleece Pullover Hoodie", ["men"], "apparel", "jackets", "jacket", 3295],
  ["Under Armour", "Training Mesh Shorts", ["men", "women"], "apparel", "shorts", "shorts", 1695],
  ["Nike", "Junior Play Shorts", ["youth"], "apparel", "shorts", "shorts", 1299],
  ["adidas", "Tapered Warm-Up Pants", ["men", "women"], "apparel", "pants", "pants", 2800],
  ["New Balance", "Studio Jogger Pants", ["women"], "apparel", "pants", "pants", 2995],
  ["Nike", "Junior Everyday Tee", ["youth"], "apparel", "tops", "tee", 1299],
  ["adidas", "Junior Zip Track Jacket", ["youth"], "apparel", "jackets", "jacket", 2200],
  ["Puma", "Junior Jogger Pants", ["youth"], "apparel", "pants", "pants", 1895],
  ["Nike", "Curved Brim Cap", ["men", "women"], "accessories", "headwear", "cap", 1395],
  ["Vans", "Youth Everyday Cap", ["youth"], "accessories", "headwear", "cap", 1299],
  ["Jordan", "Cushioned Crew Socks, 3 Pairs", ["men", "women", "youth"], "accessories", "socks", "socks", 1299],
  ["Anta", "Court Grip Socks, 2 Pairs", ["men", "women"], "accessories", "socks", "socks", 1299],
  ["Under Armour", "Gym Duffel Bag", ["men", "women"], "accessories", "bags", "bag", 2495],
  ["Puma", "School Backpack", ["youth", "men", "women"], "accessories", "bags", "bag", 1999],
  ["Crocs", "Sneaker Cleaning Kit", ["men", "women", "youth"], "accessories", "shoe-cleaners", "cleaner", 1299],
  ["Vans", "Foam Cleaner and Brush Set", ["men", "women"], "accessories", "shoe-cleaners", "cleaner", 1299],
];

const half = (a, b) => Array.from({ length: (b - a) * 2 + 1 }, (_, i) => String(a + i / 2));
const sizesFor = (gender, age) => {
  if (gender === "men") return ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12", "13", "14"];
  if (gender === "women") return half(5, 10);
  if (age === "older-kids") return ["3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7"];
  if (age === "younger-kids") return ["11C", "12C", "13C", "1Y", "2Y", "3Y"];
  return ["4C", "5C", "6C", "7C", "8C", "9C", "10C"];
};

const slug = (s) => s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const daysAgo = (n) => new Date(Date.UTC(2026, 10, 25) - n * 86400000).toISOString().slice(0, 10);
const pickColors = (n, start) => Array.from({ length: n }, (_, k) => colorNames[(start + k * 5) % colorNames.length]);

const products = [];

footwear.forEach(([vendor, name, gender, category, art, base, model, tags, age], i) => {
  const onSale = i % 5 === 2;
  const off = [0.2, 0.3, 0.5, 0.25, 0.15][Math.floor(i / 5) % 5];
  const soldOut = i === 12 || i === 33;
  const lastPairs = i === 7 || i === 27 || i === 42;
  const isNew = !soldOut && (i % 6 === 0 || i % 11 === 4);
  const count = i % 9 === 0 ? 6 : int(1, 4);
  const variants = pickColors(count, i).map((color, k) => {
    const [hex, accent, family] = COLORS[color];
    const regular = k === 2 ? base + 500 : base;
    const price = onSale ? round95(regular * (1 - off)) : regular;
    return {
      color, family, hex, accent, price,
      ...(price < regular ? { compareAt: regular } : {}),
      sizes: sizesFor(gender, age).map((size, s) => ({
        size,
        stock: soldOut ? 0 : lastPairs ? (k === 0 && s < 3 ? 1 : 0) : rand() < 0.15 ? 0 : int(1, 9),
      })),
    };
  });
  const use = tags.includes("basketball")
    ? "quick cuts and confident landings on the court"
    : category === "slides-sandals"
      ? "easy days, wet floors and post-game recovery"
      : category === "performance"
        ? "steady training days and comfortable miles"
        : "everyday outfits that need one dependable pair";
  products.push({
    handle: slug(`${vendor} ${name}`),
    sku: `FLM-${1001 + i}`,
    vendor, name,
    genders: [gender],
    department: "footwear",
    category, art,
    ...(age ? { ageGroup: age } : {}),
    ...(model ? { model } : {}),
    tags, isNew,
    createdAt: daysAgo(((i * 7) % 90) + (isNew ? 0 : 60)),
    sold: int(12, 480),
    rating: Math.round((4 + rand()) * 10) / 10,
    reviews: int(6, 210),
    description: `The ${name} from ${vendor} is made for ${use}. Clean lines, a cushioned footbed and a grippy outsole keep it comfortable from morning to night.`,
    details: category === "slides-sandals"
      ? ["Soft foam construction", "Contoured footbed", "Textured outsole for grip", "Wipe clean with a damp cloth"]
      : ["Durable upper with reinforced toe", "Cushioned midsole", "Rubber outsole", "Padded collar", "Spot clean only"],
    variants,
  });
});

gear.forEach(([vendor, name, genders, department, category, art, price], i) => {
  const sale = i % 5 === 1 ? round95(price * 0.75) : price;
  const sizes = department === "apparel" ? (genders[0] === "youth" ? ["S", "M", "L"] : ["XS", "S", "M", "L", "XL", "2XL"]) : ["One Size"];
  products.push({
    handle: slug(`${vendor} ${name}`),
    sku: `FLM-${2001 + i}`,
    vendor, name, genders, department, category, art,
    tags: [],
    isNew: i % 4 === 0,
    createdAt: daysAgo(i * 5 + 3),
    sold: int(10, 300),
    rating: Math.round((4 + rand()) * 10) / 10,
    reviews: int(3, 90),
    description: `An easy ${category.replace("-", " ")} pick from ${vendor} that goes well with your favorite sneakers. Comfortable, hard-wearing and simple to care for.`,
    details: ["Comfortable everyday materials", "Durable construction", "Follow the care label"],
    variants: pickColors(department === "apparel" ? 3 : 2, i + 3).map((color) => {
      const [hex, accent, family] = COLORS[color];
      return {
        color, family, hex, accent, price: sale,
        ...(sale < price ? { compareAt: price } : {}),
        sizes: sizes.map((size) => ({ size, stock: rand() < 0.1 ? 0 : int(2, 15) })),
      };
    }),
  });
});

products.push({
  handle: "felimons-gift-card",
  sku: "FLM-GIFT",
  vendor: "Felimon’s",
  name: "Felimon’s Digital Gift Card",
  genders: ["men", "women", "youth"],
  department: "gift-cards", category: "gift-cards", art: "giftcard",
  tags: ["gift"],
  isNew: false, createdAt: daysAgo(120), sold: 260, rating: 5, reviews: 41,
  description: "Let them choose their own pair. The code arrives by email and can be used on anything in the store.",
  details: ["Delivered by email", "No delivery fee", "Not eligible for discounts"],
  variants: [{
    color: "Ink and Gold", family: "Black", hex: "#0b0b0c", accent: "#c9a24b", price: 1000,
    image: "/products/site-gift.webp",
    sizes: [1000, 2000, 3000, 5000].map((price) => ({ size: `₱${price.toLocaleString("en-PH")}`, stock: 99, price })),
  }],
});

// Real best sellers replace any mock listing of the same adult model.
const realModels = new Set(BESTSELLERS.map((b) => b[6]));
for (let i = products.length - 1; i >= 0; i--) {
  const p = products[i];
  if (p.model && realModels.has(p.model) && !p.genders.includes("youth")) products.splice(i, 1);
}
BESTSELLERS.forEach(([handle, vendor, name, price, category, art, model, tags, color, family, hex, accent, photo, , description], i) => {
  products.unshift({
    handle,
    sku: `FLM-${3001 + i}`,
    vendor, name,
    genders: ["men", "women"],
    department: "footwear",
    category, art, model, tags,
    isNew: false,
    createdAt: PRICES_CHECKED,
    // Ranking weight only, so these lead the "Best selling" order.
    sold: 1000 - i,
    description,
    details: ["100% authentic", "Brand-new in original box", "Unisex, listed in US men’s sizes"],
    variants: [{
      color, family, hex, accent, price,
      // A photo is only linked once its file exists, so a model can wait for one.
      ...(photo && existsSync(`public/products/${photo}.webp`) ? { image: `/products/${photo}.webp` } : {}),
      // Sample stock: replace with your real inventory.
      sizes: ["6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"].map((size) => ({ size, stock: 5 })),
    }],
  });
});

// Only real products are listed. `--samples` also writes the invented sample catalog, for development.
const catalog = process.argv.includes("--samples")
  ? products
  : products.filter((p) => p.sku.startsWith("FLM-3") || p.department === "gift-cards");
writeFileSync("src/data/products.json", JSON.stringify(catalog, null, 1) + "\n");
console.log(`${catalog.length} products written`);
