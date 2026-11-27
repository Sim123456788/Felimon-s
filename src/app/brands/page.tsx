import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { brandSlug } from "@/lib/catalog";
import { BRANDS } from "@/lib/collections";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Brands", description: "Shop by brand at Felimon’s." };

export default async function BrandsPage() {
  const products = await getProducts();
  return (
    <Page title="Brands" intro="Pick a name to see what is on the shelf.">
      <ul className="flex flex-wrap gap-2">
        {BRANDS.map((b) => (
          <li key={b} className="min-w-[calc(50%-0.25rem)] flex-1 md:min-w-[11rem]">
            <Link href={`/collections/${brandSlug(b)}`} className="flex min-h-28 flex-col items-center justify-center border border-line bg-white p-3 text-center transition-colors hover:bg-ink hover:text-gold">
              <span className="display text-2xl">{b}</span>
              <span className="text-xs opacity-70">{products.filter((p) => p.vendor === b).length} {products.filter((p) => p.vendor === b).length === 1 ? "product" : "products"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
