"use client";

import Link from "next/link";
import { useState } from "react";
import { brandSlug } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductGrid } from "./ProductCard";

export function BrandShelf({ products }: { products: Product[] }) {
  const tabs = ["All", ...new Set(products.map((p) => p.vendor))];
  const [tab, setTab] = useState("All");
  const shown = products.filter((p) => tab === "All" || p.vendor === tab).slice(0, 8);
  const slug = brandSlug(tab);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-3xl md:text-4xl">Shop by Brand</h2>
        <div role="tablist" aria-label="Brands" className="flex max-w-full overflow-x-auto" onKeyDown={(e) => {
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!d) return;
          const i = (tabs.indexOf(tab) + d + tabs.length) % tabs.length;
          setTab(tabs[i]);
          document.getElementById(`tab-${i}`)?.focus();
        }}>
          {tabs.map((t, i) => (
            <button key={t} id={`tab-${i}`} type="button" role="tab" aria-selected={t === tab} aria-controls="brand-panel" tabIndex={t === tab ? 0 : -1} onClick={() => setTab(t)} className={`eyebrow min-h-11 shrink-0 border-b-2 px-4 ${t === tab ? "border-gold" : "border-transparent text-stone"}`}>{t}</button>
          ))}
        </div>
        <Link href={tab === "All" ? "/collections/all" : `/collections/${slug}`} className="gold-rule py-2 text-sm font-semibold">View all →</Link>
      </div>
      <div id="brand-panel" role="tabpanel" aria-labelledby={`tab-${tabs.indexOf(tab)}`} key={tab}>
        <ProductGrid products={shown} center />
      </div>
    </>
  );
}
