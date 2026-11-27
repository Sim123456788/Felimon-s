"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type KeyboardEvent } from "react";
import { POPULAR_SEARCHES as POPULAR } from "@/lib/catalog";
import { COLLECTIONS } from "@/lib/collections";
import { search } from "@/lib/data";
import { priceLabel, productAlt } from "@/lib/product";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";
import { Dialog } from "./Dialog";
import { ProductPhoto } from "./ProductPhoto";

const MODELS = ["Dunk Low", "Campus", "Spezial", "Speedcross", "Vomero 5", "550", "Speedcat"];
const FEATURED = ["performance", "retro-classics", "lifestyle"];
const searchHref = (q: string) => `/search?q=${encodeURIComponent(q)}`;

export function SearchPanel() {
  const open = useStore((s) => s.searchOpen);
  const setOpen = useStore((s) => s.setSearchOpen);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ q: string; products: Product[] }>({ q: "", products: [] });
  const [cursor, setCursor] = useState(-1);

  useEffect(() => {
    let current = true;
    const t = setTimeout(async () => {
      const q = query.trim();
      const products = q ? await search(q) : [];
      if (!current) return;
      setResults({ q, products });
      setCursor(-1);
    }, 150);
    return () => {
      current = false;
      clearTimeout(t);
    };
  }, [query]);

  const typed = results.q !== "";
  const products = results.products.slice(0, 4);
  const suggestions = typed
    ? [...new Set([
        ...POPULAR.filter((p) => p.toLowerCase().includes(results.q.toLowerCase())),
        ...results.products.flatMap((p) => [p.model, p.vendor, `${p.vendor} ${p.category.replace(/-/g, " ")}`]).filter((x): x is string => Boolean(x)),
      ])].slice(0, 5)
    : [];
  const matches = typed
    ? COLLECTIONS.filter((c) => c.slug !== "all" && (c.title.toLowerCase().includes(results.q.toLowerCase()) || (FEATURED.includes(c.slug) && results.products.some(c.match))))
        // Collections named after the query come first.
        .sort((a, b) => Number(b.title.toLowerCase().includes(results.q.toLowerCase())) - Number(a.title.toLowerCase().includes(results.q.toLowerCase())))
        .slice(0, 4)
    : [];
  // One flat list so the arrow keys can walk every block in reading order.
  const options = [...suggestions.map(searchHref), ...products.map((p) => `/products/${p.handle}`), ...matches.map((c) => `/collections/${c.slug}`)];

  const close = () => setOpen(false);
  const go = (href: string) => {
    close();
    router.push(href);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!options.length) return;
      const next = e.key === "ArrowDown" ? cursor + 1 : cursor <= -1 ? options.length - 1 : cursor - 1;
      setCursor(next >= options.length ? -1 : next);
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (cursor >= 0 && options[cursor]) go(options[cursor]);
      else if (query.trim()) go(searchHref(query.trim()));
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };
  const option = (i: number) => ({
    id: `search-option-${i}`,
    role: "option",
    "aria-selected": cursor === i,
    onClick: close,
    onMouseEnter: () => setCursor(i),
  });
  const hl = (i: number) => (cursor === i ? "bg-white outline-2 outline-gold" : "");

  const chips = (title: string, items: string[]) => (
    <div>
      <h2 className="eyebrow text-stone">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((q) => (
          <li key={q}><button type="button" className="chip" onClick={() => setQuery(q)}>{q}</button></li>
        ))}
      </ul>
    </div>
  );

  return (
    <Dialog open={open} onClose={close} label="Search" className="sheet">
      <div className="wrap max-h-[100dvh] overflow-y-auto py-4">
        <div className="flex items-center gap-2 border-b-2 border-ink">
          <Search size={20} aria-hidden />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded={options.length > 0}
            aria-controls="search-results"
            aria-activedescendant={cursor >= 0 ? `search-option-${cursor}` : undefined}
            aria-label="Search products"
            autoComplete="off"
            placeholder="Search sneakers, brands, models"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            className="min-h-14 flex-1 bg-transparent px-2 text-lg outline-none"
          />
          {query && <button type="button" className="eyebrow min-h-11 px-2" onClick={() => setQuery("")}>Clear</button>}
          <button type="button" className="icon-btn" aria-label="Close search" onClick={close}><X /></button>
        </div>

        <p className="sr-only" role="status">{typed ? `${results.products.length} products found` : ""}</p>

        <div id="search-results" role="listbox" aria-label="Search results" className="py-6">
          {typed && results.products.length > 0 && (
            <div className="grid gap-8 lg:grid-cols-[1fr_2fr_1fr]">
              <div>
                <h2 className="eyebrow text-stone">Top Suggestions</h2>
                <ul className="mt-3">
                  {suggestions.map((s, i) => (
                    <li key={s}><Link {...option(i)} href={searchHref(s)} className={`flex min-h-11 items-center px-2 text-sm ${hl(i)}`}>{s}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="eyebrow text-stone">Products</h2>
                <ul className="mt-3 grid gap-2 md:grid-cols-2">
                  {products.map((p, n) => {
                    const i = suggestions.length + n;
                    const v = p.variants[0];
                    return (
                      <li key={p.handle}>
                        <Link {...option(i)} href={`/products/${p.handle}`} className={`flex gap-3 p-2 ${hl(i)}`}>
                          <ProductPhoto image={v.image} label={productAlt(p, v.color)} className="h-20 w-24 shrink-0 bg-white" />
                          <span className="min-w-0">
                            <span className="eyebrow block text-stone">{p.vendor}</span>
                            <span className="line-clamp-2 text-sm">{p.name}</span>
                            <span className="text-sm font-semibold">{priceLabel(p)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <Link href={searchHref(results.q)} onClick={close} className="btn btn-secondary mt-4 w-full">View all {results.products.length} results</Link>
              </div>
              <div>
                <h2 className="eyebrow text-stone">Featured Collections</h2>
                <ul className="mt-3">
                  {matches.map((c, n) => {
                    const i = suggestions.length + products.length + n;
                    return <li key={c.slug}><Link {...option(i)} href={`/collections/${c.slug}`} className={`flex min-h-11 items-center px-2 text-sm ${hl(i)}`}>{c.title}</Link></li>;
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-6 pb-4">
          {typed && !results.products.length && <p className="text-stone">No matches for “{results.q}”. Try one of these instead.</p>}
          {!results.products.length && chips("Most Searched Models", MODELS)}
          {chips("Popular Searches", POPULAR)}
        </div>
      </div>
    </Dialog>
  );
}
