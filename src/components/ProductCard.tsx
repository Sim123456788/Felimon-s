"use client";

import { Heart, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatPeso } from "@/lib/format";
import { discountPercent, isLowStock, isSoldOut, priceLabel, productAlt } from "@/lib/product";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { ProductPhoto } from "./ProductPhoto";

export function WishButton({ product, className = "" }: { product: Pick<Product, "handle" | "name">; className?: string }) {
  const saved = useStore((s) => s.wishlist.includes(product.handle));
  const toggle = useStore((s) => s.toggleWishlist);
  return (
    <button type="button" className={`icon-btn ${className}`} aria-pressed={saved} aria-label={`${saved ? "Remove" : "Save"} ${product.name} ${saved ? "from" : "to"} wishlist`} onClick={() => toggle(product.handle, product.name)}>
      <Heart key={String(saved)} size={18} className={saved ? "fill-sale text-sale" : ""} />
    </button>
  );
}

export function ProductCard({ product: p }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const [picking, setPicking] = useState(false);
  const addToCart = useStore((s) => s.addToCart);
  const v = p.variants[index];
  const soldOut = isSoldOut(p);
  const off = discountPercent(v);
  const href = `/products/${p.handle}${index ? `?color=${encodeURIComponent(v.color)}` : ""}`;
  const ranged = new Set(p.variants.flatMap((x) => x.sizes.map((s) => s.price ?? x.price))).size > 1;
  const oneSize = v.sizes.length === 1;

  const quickAdd = (size: string) => {
    addToCart(p, v, size);
    setPicking(false);
  };

  return (
    <article className="group flex min-w-0 flex-col border border-line bg-white" onMouseLeave={() => setPicking(false)}>
      <div className="photo-tile relative aspect-square overflow-hidden">
        <Link href={href} className="absolute inset-0">
          <ProductPhoto image={v.image} label={productAlt(p, v.color)} className={`absolute inset-0 !h-full !w-full p-3 md:p-5 ${soldOut ? "grayscale" : ""}`} />
        </Link>
        <ul className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1 text-[10px] font-bold uppercase tracking-wider">
          {soldOut && <li className="bg-sale px-2 py-1 text-white">Sold out</li>}
          {!soldOut && off > 0 && <li className="bg-gold px-2 py-1 text-ink">-{off}%</li>}
          {!soldOut && p.isNew && <li className="bg-ink px-2 py-1 text-paper">New</li>}
          {isLowStock(p) && <li className="border border-ink bg-white px-2 py-1">Few left</li>}
        </ul>
        <WishButton product={p} className="!absolute right-0 top-0" />

        {!soldOut && (
          <>
            <button type="button" className="icon-btn !absolute bottom-2 right-2 rounded-full bg-ink text-paper md:!hidden" aria-expanded={picking} aria-label={`Quick add ${p.name}`} onClick={() => setPicking((x) => !x)}>
              {picking ? <X size={18} /> : <Plus size={18} />}
            </button>
            <div className={`absolute inset-x-0 bottom-0 max-h-full overflow-y-auto border-t border-line bg-white/95 p-2 transition duration-200 max-md:right-14 md:translate-y-full md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100 ${picking ? "" : "max-md:hidden"}`}>
              {oneSize ? (
                <button type="button" className="btn btn-primary w-full" disabled={!v.sizes[0].stock} onClick={() => quickAdd(v.sizes[0].size)}>Add to Bag</button>
              ) : (
                <>
                  <p className="eyebrow mb-1 text-center">{p.department === "gift-cards" ? "Choose amount to add" : "Pick a size to Add to Bag"}</p>
                  <ul className="grid grid-cols-4 gap-1">
                    {v.sizes.map((s) => (
                      <li key={s.size}><button type="button" className="size-btn w-full !text-xs" disabled={!s.stock} aria-label={`Add size ${s.size} to bag`} onClick={() => quickAdd(s.size)}>{s.size}</button></li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="eyebrow text-stone">{p.vendor}</p>
        <h3 className="line-clamp-2 text-sm font-medium leading-5"><Link href={href} className="hover:underline">{p.name}</Link></h3>
        <p className="mt-auto pt-1 text-sm font-semibold">
          {ranged ? (
            <span className={off ? "text-sale" : ""}>{priceLabel(p)}</span>
          ) : (
            <>
              <span className={off ? "text-sale" : ""}>{formatPeso(v.price)}</span>
              {v.compareAt && <s className="ml-2 font-normal text-stone"><span className="sr-only">Regular price </span>{formatPeso(v.compareAt)}</s>}
            </>
          )}
        </p>
        {p.variants.length > 1 && (
          <div className="flex items-center">
            {p.variants.slice(0, 4).map((x, i) => (
              <button key={x.color} type="button" className="grid h-11 w-8 place-items-center" aria-label={`Show ${x.color}`} aria-pressed={i === index} onClick={() => setIndex(i)} onMouseEnter={() => setIndex(i)}>
                <span className={`h-4 w-4 rounded-full border border-black/25 ${i === index ? "ring-2 ring-ink ring-offset-2" : ""}`} style={{ background: `linear-gradient(135deg, ${x.hex} 62%, ${x.accent} 62%)` }} />
              </button>
            ))}
            {p.variants.length > 4 && <Link href={href} className="ml-1 text-xs text-stone" aria-label={`${p.variants.length - 4} more colors`}>+{p.variants.length - 4}</Link>}
          </div>
        )}
      </div>
    </article>
  );
}

export function ProductGrid({ products, center = false }: { products: Product[]; center?: boolean }) {
  // Centering keeps a short row balanced instead of leaving empty columns on the right.
  const list = center ? "flex flex-wrap justify-center" : "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4";
  const item = center ? "w-[calc(50%-0.25rem)] md:w-[calc(33.333%-0.667rem)] xl:w-[calc(25%-0.75rem)]" : "";
  return (
    <ul className={`gap-2 md:gap-4 ${list}`}>
      {products.map((p) => <li key={p.handle} className={`grid min-w-0 ${item}`}><ProductCard product={p} /></li>)}
    </ul>
  );
}
