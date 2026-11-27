// Adds one photo to the store: resizes it, strips camera/location metadata and records its credit.
// Usage: npm run photo -- <name> <image-file> --artist "Name" --license "Used with permission" --source <url>
// Naming the photo "xt-6-white" puts it on the homepage hero and the XT-6 product page.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const [name, file, ...rest] = process.argv.slice(2);
const flag = (key) => (rest.includes(`--${key}`) ? rest[rest.indexOf(`--${key}`) + 1] : undefined);
const artist = flag("artist");
const license = flag("license");
if (!name || !/^[a-z0-9-]+$/.test(name) || !file || !artist || !license) {
  console.error('Usage: npm run photo -- <name> <image-file> --artist "Name" --license "Used with permission" [--source URL] [--title T] [--license-url URL]');
  process.exit(1);
}
// On a Mac the background is removed automatically; pass --keep-background to skip it.
let source = file;
if (process.platform === "darwin" && !rest.includes("--keep-background")) {
  source = join(mkdtempSync(join(tmpdir(), "felimons-photo-")), "cutout.png");
  execFileSync("swift", ["scripts/cutout.swift", file, source], { stdio: "inherit" });
}
await sharp(source).rotate().trim({ threshold: 1 }).resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85, alphaQuality: 95 }).toFile(`public/products/${name}.webp`);
const path = "src/data/photo-credits.json";
const credits = JSON.parse(readFileSync(path, "utf8"));
credits[name] = { title: flag("title") ?? name, artist, license, licenseUrl: flag("license-url"), source: flag("source") ?? "" };
writeFileSync(path, JSON.stringify(credits, null, 2) + "\n");
console.log(`added public/products/${name}.webp`);
if (name === "xt-6-white") execFileSync(process.execPath, ["scripts/generate-products.mjs"], { stdio: "inherit" });
