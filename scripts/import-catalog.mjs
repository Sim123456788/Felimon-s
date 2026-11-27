// Usage: node scripts/import-catalog.mjs <products.json> [--exclude-vendor "Name"] [--limit 300]
// Replaces src/data/products.json with the converted feed. The Felimon’s gift card is kept.
import { readFileSync, writeFileSync } from "node:fs";
import { convert } from "./shopify-to-catalog.mjs";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--"));
if (!file) {
  console.error("Usage: node scripts/import-catalog.mjs <products.json> [--exclude-vendor Name] [--limit N]");
  process.exit(1);
}
const flag = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const raw = JSON.parse(readFileSync(file, "utf8"));
const source = Array.isArray(raw) ? raw : raw.products;
if (!Array.isArray(source)) throw new Error("Expected { products: [...] } or an array of products.");

const products = convert(source, { excludeVendors: flag("--exclude-vendor"), limit: Number(flag("--limit")[0]) || Infinity });
const current = JSON.parse(readFileSync("src/data/products.json", "utf8"));
const gift = current.find((p) => p.department === "gift-cards");
writeFileSync("src/data/products.json", JSON.stringify([...products, ...(gift ? [gift] : [])], null, 1) + "\n");
console.log(`${products.length} products imported${gift ? " (+ gift card)" : ""}`);
