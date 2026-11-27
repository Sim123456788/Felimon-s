"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { applyFilters, brandSlug, PAGE_SIZE, parseFilters, SORTS, type Filters } from "@/lib/catalog";
import { formatPeso, titleCase } from "@/lib/format";
import { isOnSale, isSoldOut } from "@/lib/product";
import type { Product } from "@/lib/types";
import { Dialog } from "./Dialog";
import { ProductGrid } from "./ProductCard";

type ListKey = "category" | "brand" | "size" | "color";
type Patch = Record<string, string | undefined>;

const SWATCHES: Record<string, string> = {
  White: "#f4f4f1", Black: "#1c1c1f", Red: "#b3261e", Blue: "#2349a8", Green: "#275c43", Beige: "#e9dfc8",
  Grey: "#9a9ca1", Pink: "#e8a9b4", Orange: "#e0702a", Purple: "#9c85c4", Gold: "#c9a24b",
};

/** Toddler (C) sizes, then youth (Y), then adult; anything without a number sorts last. */
const sizeRank = (s: string) => {
  const n = parseFloat(s.replace(/^[^\d]+/, ""));
  return (/\dC\b/i.test(s) ? 0 : /\dY\b/i.test(s) ? 100 : 200) + (Number.isFinite(n) ? n : 999);
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-b border-line py-2">
      <summary className="eyebrow flex min-h-11 list-none items-center justify-between">{title}<ChevronDown size={16} className="transition-transform group-open:rotate-180" /></summary>
      <div className="pb-3 pt-1">{children}</div>
    </details>
  );
}

function Panel({ base, filters, update, idPrefix }: { base: Product[]; filters: Filters; update: (p: Patch) => void; idPrefix: string }) {
  const unique = (values: string[]) => [...new Set(values)];
  const categories = unique(base.map((p) => p.category)).sort();
  const brands = unique(base.map((p) => p.vendor)).sort((a, b) => a.localeCompare(b));
  const sizes = unique(base.filter((p) => p.department === "footwear").flatMap((p) => p.variants.flatMap((v) => v.sizes.map((s) => s.size)))).sort((a, b) => sizeRank(a) - sizeRank(b));
  const colors = unique(base.flatMap((p) => p.variants.map((v) => v.family))).sort();
  const ceiling = Math.ceil(Math.max(1000, ...base.flatMap((p) => p.variants.map((v) => v.price))) / 500) * 500;
  const [price, setPrice] = useState({ min: filters.min ?? 0, max: filters.max ?? ceiling });

  useEffect(() => setPrice({ min: filters.min ?? 0, max: filters.max ?? ceiling }), [filters.min, filters.max, ceiling]);

  // A switch is only offered when it would change the list.
  const availability = (
    [
      ["sale", "Sale only", base.some(isOnSale)],
      ["instock", "In stock only", base.some(isSoldOut)],
    ] as const
  ).filter(([key, , useful]) => useful || filters[key]);

  const toggle = (key: ListKey, value: string) => {
    const now = filters[key];
    const next = now.includes(value) ? now.filter((x) => x !== value) : [...now, value];
    update({ [key]: next.join(",") || undefined });
  };
  const check = (key: ListKey, value: string, label: string) => (
    <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm lg:min-h-9">
      <input type="checkbox" className="h-4 w-4 accent-ink" checked={filters[key].includes(value)} onChange={() => toggle(key, value)} />
      {label}
    </label>
  );
  const commit = () => update({ min: price.min > 0 ? String(price.min) : undefined, max: price.max < ceiling ? String(price.max) : undefined });

  return (
    <div>
      {availability.length > 0 && <Group title="Availability">
        {availability.map(([key, label]) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-center justify-between text-sm">
            {label}
            <input type="checkbox" role="switch" className="h-5 w-5 accent-ink" checked={filters[key]} onChange={(e) => update({ [key]: e.target.checked ? "1" : undefined })} />
          </label>
        ))}
      </Group>}
      {categories.length > 1 && <Group title="Category">{categories.map((c) => check("category", c, titleCase(c)))}</Group>}
      {brands.length > 1 && <Group title="Brand">{brands.map((b) => check("brand", brandSlug(b), b))}</Group>}
      {sizes.length > 0 && (
        <Group title="Shoe size (US)">
          <div className="grid grid-cols-4 gap-1">
            {sizes.map((s) => <button key={s} type="button" className="size-btn" aria-pressed={filters.size.includes(s)} onClick={() => toggle("size", s)}>{s}</button>)}
          </div>
        </Group>
      )}
      <Group title="Color">
        <div className="grid grid-cols-4 gap-2">
          {colors.map((c) => (
            <button key={c} type="button" className="flex flex-col items-center gap-1 py-1 text-[11px]" aria-pressed={filters.color.includes(c)} onClick={() => toggle("color", c)}>
              <span className={`h-8 w-8 rounded-full border border-black/25 transition ${filters.color.includes(c) ? "ring-2 ring-ink ring-offset-2" : ""}`} style={{ background: SWATCHES[c] }} />
              {c}
            </button>
          ))}
        </div>
      </Group>
      <Group title="Price">
        <p className="mb-2 text-sm font-semibold">{formatPeso(price.min)} – {formatPeso(price.max)}</p>
        {(["min", "max"] as const).map((end) => (
          <div key={end} className="flex items-center gap-2">
            <label htmlFor={`${idPrefix}-${end}`} className="w-8 text-xs capitalize text-stone">{end}</label>
            <input
              id={`${idPrefix}-${end}`} type="range" min={0} max={ceiling} step={100} value={price[end]} className="h-11 flex-1 accent-ink"
              aria-valuetext={formatPeso(price[end])}
              onChange={(e) => {
                const n = Number(e.target.value);
                setPrice((p) => (end === "min" ? { min: Math.min(n, p.max), max: p.max } : { min: p.min, max: Math.max(n, p.min) }));
              }}
              onPointerUp={commit} onKeyUp={commit} onBlur={commit}
            />
          </div>
        ))}
      </Group>
    </div>
  );
}

export function CollectionView({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const filters = parseFilters(new URLSearchParams(params.toString()));
  const results = applyFilters(products, filters);
  const page = Math.max(1, Number(params.get("page")) || 1);
  const shown = results.slice(0, page * PAGE_SIZE);

  /** Writes filters to the URL so every view can be shared. Changing a filter resets paging. */
  const update = (patch: Patch, history: "push" | "replace" = "push") => {
    const next = new URLSearchParams(window.location.search);
    if (!("page" in patch)) next.delete("page");
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k);
    const query = next.toString();
    window.history[`${history}State`](null, "", query ? `?${query}` : window.location.pathname);
  };

  const without = (key: ListKey, value: string) => ({ [key]: filters[key].filter((x) => x !== value).join(",") || undefined });
  const brandName = (slug: string) => products.find((p) => brandSlug(p.vendor) === slug)?.vendor ?? slug;
  const chips: [string, Patch][] = [
    ...filters.category.map((v): [string, Patch] => [titleCase(v), without("category", v)]),
    ...filters.brand.map((v): [string, Patch] => [brandName(v), without("brand", v)]),
    ...filters.size.map((v): [string, Patch] => [`Size ${v}`, without("size", v)]),
    ...filters.color.map((v): [string, Patch] => [v, without("color", v)]),
    ...(filters.gender ? [[titleCase(filters.gender), { gender: undefined }] as [string, Patch]] : []),
    ...(filters.age ? [[titleCase(filters.age), { age: undefined }] as [string, Patch]] : []),
    ...(filters.model ? [[filters.model, { model: undefined }] as [string, Patch]] : []),
    ...(filters.min !== undefined ? [[`From ${formatPeso(filters.min)}`, { min: undefined }] as [string, Patch]] : []),
    ...(filters.max !== undefined ? [[`Up to ${formatPeso(filters.max)}`, { max: undefined }] as [string, Patch]] : []),
    ...(filters.discount !== undefined ? [[`Up to ${filters.discount}% off`, { discount: undefined }] as [string, Patch]] : []),
    ...(filters.sale ? [["Sale only", { sale: undefined }] as [string, Patch]] : []),
    ...(filters.instock ? [["In stock only", { instock: undefined }] as [string, Patch]] : []),
    ...(filters.last ? [["Last pairs", { last: undefined }] as [string, Patch]] : []),
  ];
  const clearAll = () => {
    const keep = new URLSearchParams(window.location.search);
    const q = keep.get("q");
    window.history.pushState(null, "", q ? `?q=${encodeURIComponent(q)}` : window.location.pathname);
  };

  if (!products.length)
    return (
      <div className="mb-10 border border-line bg-white p-10 text-center md:p-16">
        <p className="display text-2xl md:text-3xl">New pairs are on the way</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone">Nothing is listed here yet. Browse what’s in stock, or ask us about the pair you want.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/collections/all" className="btn btn-primary">Shop all</Link>
          <Link href="/contact" className="btn btn-secondary">Ask the store</Link>
        </div>
      </div>
    );

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto px-1">
          <Panel base={products} filters={filters} update={update} idPrefix="side" />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-14 z-20 -mx-4 flex items-center justify-between gap-2 border-b border-line bg-paper px-4 py-2 lg:static lg:mx-0 lg:px-0">
          <button type="button" className="btn btn-secondary lg:!hidden" onClick={() => setDrawer(true)}><SlidersHorizontal size={16} />Filters{chips.length ? ` (${chips.length})` : ""}</button>
          <p className="text-sm text-stone max-md:hidden" role="status">{results.length} {results.length === 1 ? "product" : "products"}</p>
          <label className="flex items-center gap-2 text-sm">
            <span className="max-md:sr-only">Sort</span>
            <select className="field !w-auto" value={filters.sort} onChange={(e) => update({ sort: e.target.value === "featured" ? undefined : e.target.value })}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>

        {chips.length > 0 && (
          <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2 pt-3">
            {chips.map(([label, patch]) => (
              <li key={label}><button type="button" className="chip" onClick={() => update(patch)} aria-label={`Remove filter ${label}`}>{label}<X size={14} /></button></li>
            ))}
            <li><button type="button" className="gold-rule min-h-11 px-2 text-sm font-semibold" onClick={clearAll}>Clear all</button></li>
          </ul>
        )}

        <div className="pt-4">
          {results.length ? (
            <ProductGrid products={shown} />
          ) : (
            <div className="border border-line bg-white p-12 text-center">
              <p className="display text-2xl">No pairs match yet</p>
              <p className="mt-2 text-sm text-stone">Try removing a filter or two.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" className="btn btn-primary" onClick={clearAll}>Clear all filters</button>
                <Link href="/collections/all" className="btn btn-secondary">Shop all</Link>
              </div>
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="flex flex-col items-center gap-3 py-10">
            <p className="text-sm text-stone" role="status">Showing {shown.length} of {results.length}</p>
            <div className="h-1 w-48 bg-line"><div className="h-full bg-gold transition-[width] duration-300" style={{ width: `${(shown.length / results.length) * 100}%` }} /></div>
            {shown.length < results.length && <button type="button" className="btn btn-secondary" onClick={() => update({ page: String(page + 1) }, "replace")}>Load more</button>}
          </div>
        )}
      </div>

      <Dialog open={drawer} onClose={() => setDrawer(false)} label="Filters" className="drawer drawer-left">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-2">
            <h2 className="display text-lg">Filters</h2>
            <button type="button" className="icon-btn" aria-label="Close filters" onClick={() => setDrawer(false)}><X /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-4"><Panel base={products} filters={filters} update={update} idPrefix="drawer" /></div>
          <div className="grid grid-cols-2 gap-2 border-t border-line bg-white p-4">
            <button type="button" className="btn btn-secondary" onClick={clearAll}>Clear all</button>
            <button type="button" className="btn btn-primary" onClick={() => setDrawer(false)}>Show {results.length}</button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
