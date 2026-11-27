import { formatPeso } from "./format";
import type { CartLine, Product, Variant } from "./types";

export const MAX_QTY = 10;

/** Builds a bag line from catalog data. Returns null when the size is unknown or out of stock. */
export function toCartLine(p: Product, v: Variant, size: string, qty: number): CartLine | null {
  const stock = v.sizes.find((s) => s.size === size);
  if (!stock || stock.stock < 1) return null;
  const max = Math.min(stock.stock, MAX_QTY);
  return {
    id: `${p.handle}|${v.color}|${size}`,
    handle: p.handle, vendor: p.vendor, name: p.name, color: v.color, size,
    art: p.art, hex: v.hex, accent: v.accent, image: v.image, department: p.department, category: p.category,
    price: stock.price ?? v.price, compareAt: v.compareAt, max,
    qty: Math.max(1, Math.min(max, Math.floor(qty))),
  };
}

export const variantStock = (v: Variant) => v.sizes.reduce((n, s) => n + s.stock, 0);
export const totalStock = (p: Product) => p.variants.reduce((n, v) => n + variantStock(v), 0);
export const isSoldOut = (p: Product) => totalStock(p) === 0;
export const isLowStock = (p: Product) => !isSoldOut(p) && totalStock(p) <= 6;
export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));

export const discountPercent = (v: Variant) => (v.compareAt ? Math.round((1 - v.price / v.compareAt) * 100) : 0);
export const maxDiscount = (p: Product) => Math.max(...p.variants.map(discountPercent));
export const isOnSale = (p: Product) => maxDiscount(p) > 0;

export function priceLabel(p: Product) {
  const prices = p.variants.flatMap((v) => v.sizes.map((s) => s.price ?? v.price));
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return lo === hi ? formatPeso(lo) : `${formatPeso(lo)} – ${formatPeso(hi)}`;
}

export const productAlt = (p: Pick<Product, "vendor" | "name">, color: string) => `${p.vendor} ${p.name} in ${color}`;
