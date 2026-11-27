// Resizes the openly licensed photos (and strips camera/location metadata) into public/products.
// Usage: node scripts/add-photos.mjs <folder containing img/ and chosen.json>
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const dir = process.argv[2];
const chosen = JSON.parse(readFileSync(`${dir}/chosen.json`, "utf8"));
const use = ["air-force-1", "dunk-low", "vomero-5", "samba-og", "gazelle-indoor", "campus-00s", "handball-spezial", "speedcross", "xa-pro-3d", "nb-550", "nb-574", "speedcat", "puma-generic"];
const credits = {};
for (const key of use) {
  const out = key === "puma-generic" ? "suede" : key;
  await sharp(`${dir}/img/${key}.jpg`).rotate().resize(1000, 1000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/products/${out}.webp`);
  const c = chosen[key];
  credits[out] = {
    title: String(c.title).replace(/^File:/, "").replace(/\.(jpe?g|png)$/i, ""),
    artist: c.artist || "Unknown",
    license: c.license,
    licenseUrl: c.licenseUrl || undefined,
    source: c.page,
  };
}
writeFileSync("src/data/photo-credits.json", JSON.stringify(credits, null, 2) + "\n");
console.log(`${use.length} photos added`);
