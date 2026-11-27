import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductView } from "@/components/ProductView";
import { Rail, RecentlyViewed } from "@/components/Rail";
import { getProduct, getProducts } from "@/lib/data";
import { isSoldOut, minPrice } from "@/lib/product";
import { siteConfig } from "@/lib/siteConfig";
import { titleCase } from "@/lib/format";

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<{ color?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).handle);
  if (!p) return {};
  const title = `${p.vendor} ${p.name}`.replace(/^(Felimon’s) \1/, "$1");
  return { title, description: p.description, alternates: { canonical: `/products/${p.handle}` }, openGraph: { title, description: p.description } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const p = await getProduct((await params).handle);
  if (!p) notFound();
  const { color } = await searchParams;
  const initial = Math.max(0, p.variants.findIndex((v) => v.color === color));
  const all = await getProducts({ sort: "best" });
  const others = all.filter((x) => x.handle !== p.handle && x.department !== "gift-cards" && !isSoldOut(x));
  const sameShopper = (x: typeof p) => x.genders.some((g) => p.genders.includes(g));
  const pairs = others.filter((x) => x.department !== p.department && x.department !== "footwear" && sameShopper(x)).slice(0, 8);
  const alike = others
    .filter((x) => x.department === p.department && sameShopper(x))
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 8);

  const prices = p.variants.flatMap((v) => v.sizes.map((s) => s.price ?? v.price));
  // Ratings are sample data, so they are deliberately left out of structured data.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    description: p.description,
    brand: { "@type": "Brand", name: p.vendor },
    image: `${siteConfig.url}${p.variants[0].image ?? "/brand/favicon-512.png"}`,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "PHP",
      lowPrice: minPrice(p),
      highPrice: Math.max(...prices),
      offerCount: p.variants.length,
      availability: `https://schema.org/${isSoldOut(p) ? "OutOfStock" : "InStock"}`,
      url: `${siteConfig.url}/products/${p.handle}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap py-4">
        <Breadcrumbs items={[[titleCase(p.department), p.department === "gift-cards" ? "/collections/all" : p.department === "footwear" ? "/collections/all?category=footwear" : `/collections/${p.department}`], [p.name]]} />
        <div className="mt-3"><ProductView key={p.handle} product={p} initialColor={initial} /></div>
      </div>
      <Rail title="Pairs well with" products={pairs} />
      <Rail title="You may also like" products={alike} />
      <RecentlyViewed products={all} exclude={p.handle} />
    </>
  );
}
