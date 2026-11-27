// Converts a Shopify products feed ({ products: [...] }, the format of /products.json and of
// Shopify product exports) into this store's catalog. Only facts are kept: brand, model,
// colorway, sizes, availability and price. Descriptions and photos are never copied.

const COLOR_WORDS = [
  [/black|onyx|anthracite|shadow|obsidian/i, "#1c1c1f", "Black"],
  [/white|sail|summit|ivory|cream|bone|coconut/i, "#f4f4f1", "White"],
  [/red|crimson|cardinal|chile|bred|fire/i, "#b3261e", "Red"],
  [/navy|midnight|obsidian|college blue/i, "#1b2440", "Blue"],
  [/blue|royal|cobalt|sky|psychic|racer|teal|aqua/i, "#2349a8", "Blue"],
  [/green|olive|lime|pine|volt|mint|lucky/i, "#275c43", "Green"],
  [/grey|gray|smoke|cement|wolf|silver|pewter|cool/i, "#9a9ca1", "Grey"],
  [/pink|rose|blush|fuchsia|magenta/i, "#e8a9b4", "Pink"],
  [/orange|total orange|safety|mango|sunset/i, "#e0702a", "Orange"],
  [/purple|violet|lilac|grape|lavender/i, "#9c85c4", "Purple"],
  [/gold|yellow|maize|wheat|sulfur|citron/i, "#c9a24b", "Gold"],
  [/brown|tan|khaki|beige|sand|mocha|gum|desert|flax/i, "#e9dfc8", "Beige"],
];

const MODELS = ["Air Force 1", "Air Jordan 1", "Air Jordan 3", "Air Jordan 4", "Dunk Low", "Samba", "Gazelle", "Campus", "550", "9060", "Chuck 70", "Chuck Taylor", "Old Skool", "Sk8-Hi", "Kobe", "LeBron", "Sabrina", "Ja", "Giannis", "KD", "Book", "Shock Wave", "Kai", "Gel-Kayano", "Suede", "Palermo"];

const has = (s, re) => re.test(s);
const slug = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const tagList = (t) => (Array.isArray(t) ? t : String(t ?? "").split(",")).map((x) => x.trim()).filter(Boolean);

function colorFor(name) {
  const hits = COLOR_WORDS.filter(([re]) => re.test(name));
  const [, hex, family] = hits[0] ?? [null, "#9a9ca1", "Grey"];
  const accent = hits.find(([, h]) => h !== hex)?.[1] ?? (hex === "#f4f4f1" ? "#1c1c1f" : "#f4f4f1");
  return { hex, accent, family };
}

function classify(p) {
  const text = `${p.title} ${p.product_type ?? ""} ${tagList(p.tags).join(" ")}`;
  const department = has(text, /gift ?card/i)
    ? "gift-cards"
    : has(text, /shoe|sneaker|footwear|slide|sandal|clog|trainer|runner/i) && !has(text, /cleaner|lace|insole|sock/i)
      ? "footwear"
      : has(text, /tee|shirt|top|jersey|tank|jacket|hoodie|crew|short|pant|jogger|apparel/i)
        ? "apparel"
        : "accessories";

  const genders = has(text, /\b(kids?|youth|junior|jr|gs|ps|td|toddler|little|big kids|grade school|preschool)\b/i)
    ? ["youth"]
    : has(text, /\b(women'?s?|wmns|womens|ladies)\b/i)
      ? ["women"]
      : department === "footwear" && !has(text, /unisex/i) ? ["men"] : ["men", "women"];
  const ageGroup = genders[0] !== "youth" ? undefined
    : has(text, /\b(td|toddler|infant|baby)\b/i) ? "toddler"
    : has(text, /\b(ps|preschool|little|younger)\b/i) ? "younger-kids" : "older-kids";

  let category, art;
  if (department === "footwear") {
    if (has(text, /slide|sandal|clog|flip/i)) [category, art] = ["slides-sandals", "slide"];
    else if (has(text, /basketball|hoop|court|kobe|lebron|sabrina|giannis|\bja\b|\bkd\b|book|shock wave|kai/i)) [category, art] = ["performance", has(text, /low/i) ? "low" : "high"];
    else if (has(text, /running|run|pegasus|vomero|kayano|trainer|training/i)) [category, art] = ["performance", "runner"];
    else [category, art] = ["lifestyle", has(text, /high|\bhi\b|mid/i) ? "high" : "low"];
  } else if (department === "apparel") {
    const map = [[/jersey|tank/i, "jerseys", "jersey"], [/jacket|hoodie|crew|fleece/i, "jackets", "jacket"], [/short/i, "shorts", "shorts"], [/pant|jogger/i, "pants", "pants"]];
    const hit = map.find(([re]) => re.test(text));
    [category, art] = hit ? [hit[1], hit[2]] : ["tops", "tee"];
  } else if (department === "gift-cards") [category, art] = ["gift-cards", "giftcard"];
  else {
    const map = [[/cap|hat|headband|beanie|visor/i, "headwear", "cap"], [/sock/i, "socks", "socks"], [/bag|backpack|duffel|pouch/i, "bags", "bag"], [/clean|protect|care|wipe/i, "shoe-cleaners", "cleaner"]];
    const hit = map.find(([re]) => re.test(text));
    [category, art] = hit ? [hit[1], hit[2]] : ["bags", "bag"];
  }
  return { department, genders, ageGroup, category, art, text };
}

function colorway(p) {
  const quoted = p.title.match(/['‘’"“”]([^'‘’"“”]+)['‘’"“”]\s*$/);
  return quoted?.[1]?.trim();
}

/**
 * @param {object[]} products Shopify products, in the source's listing order
 * @param {{ now?: Date, excludeVendors?: string[], limit?: number }} options
 */
export function convert(products, { now = new Date(), excludeVendors = [], limit = Infinity } = {}) {
  const skip = new Set(excludeVendors.map((v) => v.toLowerCase()));
  const out = [];
  const handles = new Set();
  products.forEach((p, rank) => {
    if (out.length >= limit || !p?.title || !Array.isArray(p.variants) || !p.variants.length) return;
    const vendor = String(p.vendor ?? "").trim();
    if (!vendor || skip.has(vendor.toLowerCase())) return;
    const { department, genders, ageGroup, category, art, text } = classify(p);
    const options = (p.options ?? []).map((o) => String(o.name ?? o).toLowerCase());
    const colorIdx = options.findIndex((n) => /colou?r/.test(n));
    const sizeIdx = options.findIndex((n) => /size|amount|denomination/.test(n));
    const fallbackColor = colorway(p) ?? "Default";

    const byColor = new Map();
    for (const v of p.variants) {
      const opt = (i) => (i >= 0 ? v[`option${i + 1}`] : undefined);
      const color = String(opt(colorIdx) ?? fallbackColor);
      const size = String(opt(sizeIdx) ?? v.option1 ?? v.title ?? "One Size").replace(/^Default Title$/i, "One Size");
      const price = Math.round(Number(v.price));
      const compare = Math.round(Number(v.compare_at_price));
      if (!Number.isFinite(price) || price <= 0) continue;
      if (!byColor.has(color)) byColor.set(color, { color, ...colorFor(color === "Default" ? p.title : color), price, sizes: [], prices: [] });
      const entry = byColor.get(color);
      // The public feed only says whether a size is available, not how many are left.
      entry.sizes.push({ size, stock: v.available === false ? 0 : 5, price });
      entry.prices.push(price);
      if (compare > price) entry.compareAt = Math.max(entry.compareAt ?? 0, compare);
    }
    const variants = [...byColor.values()].map(({ prices, sizes, ...v }) => {
      const price = Math.min(...prices);
      const sameAll = prices.every((x) => x === price);
      return {
        ...v,
        price,
        ...(v.compareAt && v.compareAt > price ? { compareAt: v.compareAt } : { compareAt: undefined }),
        sizes: sizes.map(({ price: sp, ...s }) => (sameAll ? s : { ...s, price: sp })),
      };
    }).map((v) => (v.compareAt ? v : (({ compareAt: _c, ...rest }) => rest)(v)));
    if (!variants.length) return;

    let handle = slug(p.handle || `${vendor} ${p.title}`);
    while (handles.has(handle)) handle += "-2";
    handles.add(handle);

    const name = p.title.replace(new RegExp(`^${vendor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+`, "i"), "").trim();
    const model = MODELS.find((m) => new RegExp(`\\b${m.replace(/[-]/g, "[- ]?")}\\b`, "i").test(p.title));
    const tags = [
      ...(has(text, /basketball|hoop/i) || (category === "performance" && art !== "runner") ? ["basketball"] : []),
      ...(art === "runner" && department === "footwear" ? ["running"] : []),
      ...(category === "slides-sandals" ? ["slides"] : []),
      ...(genders[0] === "youth" && department === "footwear" ? ["school shoes"] : []),
    ];
    const created = p.published_at ?? p.created_at ?? now.toISOString();
    const ageDays = (now.getTime() - new Date(created).getTime()) / 86400000;
    const kind = department === "footwear" ? `${category === "slides-sandals" ? "slide" : "sneaker"}` : category.replace(/-/g, " ");

    out.push({
      handle,
      sku: String(p.variants[0].sku || handle).slice(0, 40),
      vendor,
      name,
      genders,
      department,
      category,
      art,
      ...(ageGroup ? { ageGroup } : {}),
      ...(model ? { model } : {}),
      tags,
      isNew: ageDays >= 0 && ageDays <= 45,
      createdAt: String(created).slice(0, 10),
      // No sales data in the feed: the source's listing order stands in for popularity.
      sold: products.length - rank,
      description: `Authentic ${vendor} ${kind} in the ${variants.map((v) => v.color).join(", ")} colorway${variants.length > 1 ? "s" : ""}. Check the size chart before ordering, and ask us if you need help with fit.`,
      details: department === "footwear" ? ["100% authentic", "Brand-new in original box", "US sizing"] : ["100% authentic", "Brand-new with tags"],
      variants,
    });
  });
  return out;
}
