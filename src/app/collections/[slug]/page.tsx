import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CollectionView } from "@/components/CollectionView";
import { getCollection } from "@/lib/collections";
import { getProducts } from "@/lib/data";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCollection((await params).slug);
  if (!c) return {};
  return { title: c.title, description: c.intro, alternates: { canonical: `/collections/${c.slug}` }, openGraph: { title: c.title, description: c.intro } };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const c = getCollection((await params).slug);
  if (!c) notFound();
  // Awaiting searchParams renders per request, so shared filter URLs arrive already filtered.
  await searchParams;
  const products = (await getProducts()).filter(c.match);
  return (
    <div className="wrap py-4">
      <Breadcrumbs items={[[c.title]]} />
      <h1 className="display mt-3 text-4xl md:text-5xl">{c.title}</h1>
      <p className="mb-4 mt-2 max-w-xl text-sm text-stone">{c.intro} {products.length} products in this collection.</p>
      <CollectionView key={c.slug} products={products} />
    </div>
  );
}
