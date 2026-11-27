import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CollectionView } from "@/components/CollectionView";
import { ProductGrid } from "@/components/ProductCard";
import { POPULAR_SEARCHES } from "@/lib/catalog";
import { getProducts, search } from "@/lib/data";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export const metadata: Metadata = { title: "Search", description: "Search sneakers, brands and models at Felimon’s.", robots: { index: false } };

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const results = q ? await search(q) : [];
  return (
    <div className="wrap py-4">
      <Breadcrumbs items={[["Search"]]} />
      <h1 className="display mt-3 text-3xl md:text-5xl">{q ? `Results for “${q}”` : "Search"}</h1>
      <form action="/search" role="search" className="my-4 flex max-w-xl gap-2">
        <label htmlFor="search-page" className="sr-only">Search products</label>
        <input key={q} id="search-page" name="q" type="search" defaultValue={q} placeholder="Search sneakers, brands, models" className="field" />
        <button className="btn btn-primary">Search</button>
      </form>
      {results.length ? (
        <CollectionView key={q} products={results} />
      ) : (
        <>
          {q && <p className="mb-4 text-stone">We found nothing for “{q}”. Check the spelling or try a popular search.</p>}
          <ul className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((s) => <li key={s}><Link className="chip" href={`/search?q=${encodeURIComponent(s)}`}>{s}</Link></li>)}
          </ul>
          <h2 className="display mb-4 mt-10 text-2xl">Best sellers</h2>
          <div className="pb-12"><ProductGrid products={(await getProducts({ sort: "best", instock: true })).slice(0, 4)} /></div>
        </>
      )}
    </div>
  );
}
