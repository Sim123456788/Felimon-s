"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function Rail({ title, products }: { title: string; products: Product[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: "smooth" });
  if (!products.length) return null;
  return (
    <section aria-label={title} className="wrap py-10">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="display text-2xl md:text-3xl">{title}</h2>
        <div className="flex gap-1">
          <button type="button" className="icon-btn border border-line bg-white" aria-label={`Scroll ${title} back`} onClick={() => scroll(-1)}><ChevronLeft size={18} /></button>
          <button type="button" className="icon-btn border border-line bg-white" aria-label={`Scroll ${title} forward`} onClick={() => scroll(1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <ul ref={ref} className="scroller auto-cols-[72%] md:auto-cols-[32%] lg:auto-cols-[23.8%]">
        {products.map((p) => <li key={p.handle} className="grid"><ProductCard product={p} /></li>)}
      </ul>
    </section>
  );
}

export function RecentlyViewed({ products, exclude }: { products: Product[]; exclude?: string }) {
  const recent = useStore((s) => s.recent);
  const items = recent.filter((h) => h !== exclude).map((h) => products.find((p) => p.handle === h)).filter((p): p is Product => Boolean(p));
  return <Rail title="Recently viewed" products={items} />;
}
