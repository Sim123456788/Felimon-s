"use client";

import { ChevronDown, Heart, Star, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, } from "react";
import { formatPeso } from "@/lib/format";
import { photoCredit } from "@/lib/credits";
import { memberPrice } from "@/lib/pricing";
import { discountPercent, isSoldOut, productAlt, variantStock } from "@/lib/product";
import { siteConfig } from "@/lib/siteConfig";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { Stepper } from "./CartLines";
import { Dialog } from "./Dialog";
import { ProductPhoto } from "./ProductPhoto";
import { SizeTable } from "./SizeChart";

/** The product photo and its credit. */
function Gallery({ product: p, color }: { product: Product; color: number }) {
  const v = p.variants[color];
  const credit = v.image ? photoCredit(v.image) : undefined;
  return (
    <figure className="min-w-0 lg:sticky lg:top-20 lg:self-start">
      <div className="photo-tile aspect-square overflow-hidden border border-line">
        <ProductPhoto key={v.color} image={v.image} label={productAlt(p, v.color)} className="!h-full !w-full p-4 md:p-10" />
      </div>
      {credit?.source && (
        <figcaption className="mt-2 text-[11px] text-stone">
          Photo: <a href={credit.source} target="_blank" rel="noreferrer" className="underline">{credit.artist}</a>, {credit.license}. <Link href="/credits" className="underline">All credits</Link>
        </figcaption>
      )}
    </figure>
  );
}

export function ProductView({ product: p, initialColor }: { product: Product; initialColor: number }) {
  const [color, setColor] = useState(initialColor);
  const v = p.variants[color];
  const only = v.sizes.length === 1 ? v.sizes[0].size : "";
  const [size, setSize] = useState(only);
  const [qty, setQty] = useState(1);
  const [chart, setChart] = useState(false);
  const [error, setError] = useState("");
  const [sticky, setSticky] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);

  const addToCart = useStore((s) => s.addToCart);
  const viewed = useStore((s) => s.viewed);
  const hydrated = useStore((s) => s.hydrated);
  const saved = useStore((s) => s.wishlist.includes(p.handle));
  const toggle = useStore((s) => s.toggleWishlist);

  const chosen = v.sizes.find((s) => s.size === size);
  const price = chosen?.price ?? v.price;
  const off = discountPercent(v);
  const gift = p.department === "gift-cards";
  const soldOut = isSoldOut(p);
  const colorOut = variantStock(v) === 0;
  const max = Math.max(1, Math.min(10, chosen?.stock ?? 10));

  useEffect(() => {
    if (hydrated) viewed(p.handle);
  }, [hydrated, p.handle, viewed]);

  useEffect(() => {
    // A scroll check also covers jumps that skip straight past the button.
    const check = () => setSticky((addRef.current?.getBoundingClientRect().bottom ?? 1) < 0);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const pickColor = (i: number) => {
    setColor(i);
    const next = p.variants[i].sizes;
    setSize((s) => (next.length === 1 ? next[0].size : next.some((x) => x.size === s && x.stock) ? s : ""));
    setQty(1);
    window.history.replaceState(null, "", i ? `?color=${encodeURIComponent(p.variants[i].color)}` : window.location.pathname);
  };

  const add = () => {
    if (!chosen) {
      setError(gift ? "Choose an amount first." : "Please select a size first.");
      sizesRef.current?.scrollIntoView({ block: "center" });
      sizesRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
      return;
    }
    addToCart(p, v, chosen.size, Math.min(qty, max));
  };
  const addLabel = soldOut ? "Sold out" : colorOut ? "Color sold out" : "Add to Bag";

  const sections: [string, React.ReactNode][] = [
    ["Description", <p key="d">{p.description}</p>],
    ["Details and Materials", <ul key="m" className="list-disc pl-5">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>],
    ["Shipping and Returns", <p key="s">Nationwide delivery in 3 to 7 business days, free on orders of {formatPeso(siteConfig.freeShippingThreshold)} or more. Unworn items can be exchanged within 14 days. <Link href="/returns" className="underline">Read the full policy</Link>.</p>],
    ["Authenticity", <p key="a">We sell authentic products only. Each item is inspected before packing, and your order confirmation is your proof of purchase.</p>],
  ];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:gap-14">
      <Gallery product={p} color={color} />
      <div>
        <p className="eyebrow text-stone">{p.vendor}</p>
        <h1 className="display mt-1 text-3xl md:text-4xl">{p.name}</h1>
        <p className="mt-2 text-xs text-stone">SKU {p.sku}-{String(color + 1).padStart(2, "0")}</p>
        {p.rating !== undefined && p.reviews ? (
          <p className="mt-2 flex items-center gap-1 text-sm" aria-label={`Rated ${p.rating} out of 5 from ${p.reviews} sample reviews`}>
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} aria-hidden className={n <= Math.round(p.rating!) ? "fill-gold text-gold" : "text-line"} />)}
            <span className="ml-1 text-stone">{p.rating.toFixed(1)} ({p.reviews} sample reviews)</span>
          </p>
        ) : null}
        <p className="mt-4 flex flex-wrap items-baseline gap-3 text-2xl font-semibold">
          <span className={off ? "text-sale" : ""}>{formatPeso(price)}</span>
          {v.compareAt && <s className="text-base font-normal text-stone"><span className="sr-only">Regular price </span>{formatPeso(v.compareAt)}</s>}
          {off > 0 && <span className="bg-gold px-2 py-1 text-xs font-bold">-{off}%</span>}
        </p>
        {!off && !gift && <p className="mt-1 text-sm text-gold-dark">Members pay {formatPeso(memberPrice(price))}</p>}

        {p.variants.length > 1 && (
          <fieldset className="mt-6">
            <legend className="mb-2 text-sm"><strong>Color:</strong> {v.color}</legend>
            <div className="flex flex-wrap gap-2">
              {p.variants.map((x, i) => (
                <button key={x.color} type="button" aria-label={x.color} aria-pressed={i === color} onClick={() => pickColor(i)} className={`relative w-20 border bg-white ${i === color ? "border-ink ring-1 ring-ink" : "border-line"} ${variantStock(x) ? "" : "opacity-50"}`}>
                  <ProductPhoto image={x.image} label="" className="h-16 w-full" />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {!only && (
          <div ref={sizesRef} className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 id="size-label" className="text-sm font-semibold">{gift ? "Choose an amount" : p.department === "footwear" ? "Choose a size (US)" : "Choose a size"}</h2>
              {p.department === "footwear" && <button type="button" className="min-h-11 text-sm underline" onClick={() => setChart(true)}>Size Chart</button>}
            </div>
            <div role="group" aria-labelledby="size-label" className="grid grid-cols-4 gap-2 md:grid-cols-5">
              {v.sizes.map((s) => (
                <button key={s.size} type="button" className="size-btn" disabled={!s.stock} aria-pressed={size === s.size} aria-label={s.stock ? s.size : `${s.size}, out of stock`} onClick={() => { setSize(s.size); setQty(1); setError(""); }}>{s.size}</button>
              ))}
            </div>
          </div>
        )}
        <p role="alert" className="mt-2 min-h-5 text-sm text-sale">{error}</p>
        {chosen && !gift && chosen.stock > 0 && chosen.stock <= 3 && <p className="mb-2 text-sm font-semibold text-sale">Only {chosen.stock} left in this size.</p>}

        <div className="flex gap-2">
          <Stepper value={Math.min(qty, max)} max={max} onChange={setQty} label={p.name} />
          <button ref={addRef} type="button" className="btn btn-primary flex-1" disabled={soldOut || colorOut} onClick={add}>{addLabel}</button>
        </div>
        <button type="button" className="btn btn-secondary mt-2 w-full" aria-pressed={saved} onClick={() => toggle(p.handle, p.name)}>
          <Heart size={16} className={saved ? "fill-current" : ""} />{saved ? "Saved to Wishlist" : "Add to Wishlist"}
        </button>

        <div className="mt-8 border-t border-line">
          {sections.map(([title, body], i) => (
            <details key={title} open={i === 0} className="group border-b border-line">
              <summary className="flex min-h-12 list-none items-center justify-between text-sm font-semibold uppercase tracking-wide">{title}<ChevronDown size={18} className="transition-transform group-open:rotate-180" /></summary>
              <div className="pb-4 text-sm leading-7 text-stone">{body}</div>
            </details>
          ))}
        </div>
      </div>

      <div className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white p-3 transition-transform duration-200 md:hidden ${sticky ? "" : "invisible translate-y-full"}`}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{p.name}</p>
          <p className="text-sm">{formatPeso(price)}{size && !only ? ` · ${size}` : ""}</p>
        </div>
        <button type="button" className="btn btn-primary" disabled={soldOut || colorOut} onClick={add}>{addLabel}</button>
      </div>

      <Dialog open={chart} onClose={() => setChart(false)} label="Size chart" className="modal">
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="display text-xl">Size Chart</h2>
            <button type="button" className="icon-btn" aria-label="Close size chart" onClick={() => setChart(false)}><X /></button>
          </div>
          <SizeTable />
          <Link href="/size-chart" className="gold-rule mt-3 inline-block py-2 text-sm font-semibold">Try the Size Finder →</Link>
        </div>
      </Dialog>
    </div>
  );
}
