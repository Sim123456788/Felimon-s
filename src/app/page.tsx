import { BadgeCheck, Gift, RefreshCw, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { Newsletter } from "@/components/Forms";
import { Hero } from "@/components/Hero";
import { BrandShelf } from "@/components/HomeClient";
import { RewardsCard } from "@/components/RewardsCard";
import { ProductGrid } from "@/components/ProductCard";
import articles from "@/data/articles.json";
import { hasProducts } from "@/lib/available";
import { getProduct, getProducts } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { siteConfig } from "@/lib/siteConfig";
import type { Article } from "@/lib/types";

const photo = (name: string) => `/products/${name}.webp`;

const categories: [string, string, string][] = [
  ["Men", "/collections/men", "site-men"],
  ["Women", "/collections/women", "site-women"],
  ["Youth", "/collections/youth", "site-youth"],
  ["Slides & Sandals", "/collections/slides-sandals", "site-slides"],
  ["Performance", "/collections/performance", "speedcross"],
  ["Basketball", "/collections/basketball", "site-basketball"],
  ["Lifestyle", "/collections/lifestyle", "nb-550"],
];

const featured: [string, string, string, string][] = [
  ["Basketball Essentials", "Shoes and jerseys for your next game.", "/collections/basketball", "site-court"],
  ["Trail Ready", "Grip for rough ground and rainy days.", "/collections/performance", "xa-pro-3d"],
  ["Gift Cards", "Let them pick their own pair.", "/products/felimons-gift-card", "site-gift"],
  ["Retro Classics", "Throwback shapes that never left.", "/collections/retro-classics", "site-vintage"],
];

const edits: [string, string][] = [
  ["Court Collection", "/collections/basketball"],
  ["School Ready", "/search?q=school+shoes"],
  ["Retro Running", "/search?q=retro+running"],
  ["Last Pairs", "/collections/all?last=1"],
];

const why = [
  [BadgeCheck, "Authentic Guaranteed", "Every pair is checked before it leaves the shelf."],
  [Truck, "Nationwide Delivery", "From Luzon to Mindanao, straight to your door."],
  [RefreshCw, "Easy Returns & Exchanges", "Wrong size? Exchange within 14 days."],
  [Gift, "Rewards for Members", "10% off select full-priced items and points on every order."],
] as const;

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="display text-3xl md:text-4xl">{title}</h2>
      {href && <Link href={href} className="gold-rule shrink-0 py-2 text-sm font-semibold">View all →</Link>}
    </div>
  );
}

export default async function Home() {
  // The homepage only features pairs that have a real photo.
  const photographed = (await getProducts({ category: ["footwear"], sort: "best", instock: true })).filter((p) => p.variants[0].image);
  const popular = photographed.slice(0, 8);
  const shelf = [...photographed.slice(8), ...photographed.slice(0, 8)];
  const xt6 = await getProduct("salomon-xt-6");
  // Models that are actually in stock, most popular first.
  const models = [...new Set((await getProducts({ sort: "best", instock: true })).map((p) => p.model).filter((m): m is string => Boolean(m)))].slice(0, 8);

  const store = {
    "@context": "https://schema.org",
    "@type": "ShoeStore",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/brand/favicon-512.png`,
    email: siteConfig.email,
    address: { "@type": "PostalAddress", addressLocality: "Iloilo City", addressRegion: "Iloilo", postalCode: "5000", addressCountry: "PH" },
    sameAs: [siteConfig.facebook, siteConfig.instagram, siteConfig.tiktok],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(store).replace(/</g, "\\u003c") }} />
      <Hero xt6={{ href: "/products/salomon-xt-6", price: xt6?.variants[0].price, image: xt6?.variants[0].image }} />

      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 bg-gold px-4 py-2 text-center md:gap-x-12">
        {["Authentic pairs", "Honest prices", "Nationwide delivery", "Members save 10%"].map((t) => <li key={t} className="eyebrow">{t}</li>)}
      </ul>

      <section className="wrap py-10 md:py-14">
        <Heading title="Shop by Category" />
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
          {categories.filter(([, href]) => hasProducts(href)).map(([label, href, image]) => (
            <li key={label}>
              <Link href={href} className="group flex h-full flex-col border border-line bg-white transition-colors duration-200 hover:border-ink">
                <span className="photo-tile relative block aspect-square overflow-hidden">
                  <Image src={photo(image)} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-contain p-4" />
                </span>
                <span className="flex flex-1 flex-col justify-between gap-1 p-3">
                  <span className="display text-base md:text-xl">{label}</span>
                  <span className="eyebrow text-gold-dark">Shop now →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <Heading title="Popular Products" href="/collections/all?sort=best" />
        <ProductGrid products={popular} />
      </section>

      <section className="wrap pb-10 md:pb-14">
        <Heading title="Featured Collections" />
        <ul className="grid gap-4 lg:grid-cols-3">
          {featured.filter(([, , href]) => hasProducts(href)).slice(0, 3).map(([title, text, href, image]) => (
            <li key={title}>
              <Link href={href} className="on-ink group flex h-full flex-col bg-ink text-paper">
                <span className="relative block aspect-[16/10] overflow-hidden bg-[radial-gradient(ellipse_at_center,#5a5750,#0b0b0c_72%)]">
                  <Image src={photo(image)} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-contain p-5 drop-shadow-2xl" />
                </span>
                <span className="flex flex-1 flex-col items-start gap-2 p-5 md:p-6">
                  <span className="display text-2xl">{title}</span>
                  <span className="text-sm text-paper/80">{text}</span>
                  <span className="btn btn-accent mt-auto">Shop now</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white py-10 md:py-14">
        <div className="wrap "><BrandShelf products={shelf} /></div>
      </section>

      {hasProducts("/collections/slides-sandals") && (
      <section className="overflow-hidden bg-gold">
        <div className="wrap grid items-center gap-6 py-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="eyebrow">Limited time · Until {formatDate(siteConfig.slidePromo.ends)}</p>
            <h2 className="display mt-2 text-4xl md:text-6xl">Buy 2 slides, save {siteConfig.slidePromo.discount * 100}%</h2>
            <p className="mt-3 text-sm">Mix any two pairs. The discount applies automatically in your bag.</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link href="/collections/slides-sandals" className="btn btn-primary">View all →</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[4/3] w-full max-w-md drop-shadow-2xl">
            <Image src={photo("site-slides")} alt="A pair of patterned flip-flops on sand" fill sizes="(min-width: 1024px) 33vw, 90vw" className="object-contain" />
          </div>
        </div>
      </section>
      )}

      <section className="wrap py-10 md:py-14">
        <Heading title="Footwear Icons" />
        <ul className="grid grid-cols-2 border-l border-t border-line md:grid-cols-4">
          {models.map((m) => (
            <li key={m} className="border-b border-r border-line">
              <Link href={`/collections/all?model=${encodeURIComponent(m)}`} className="display flex min-h-20 items-center justify-center bg-white px-3 text-center text-xl transition-colors duration-200 hover:bg-ink hover:text-gold md:text-2xl">{m}</Link>
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-2">
          {edits.filter(([, href]) => hasProducts(href)).map(([label, href]) => <li key={label}><Link href={href} className="chip">{label} →</Link></li>)}
        </ul>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <Heading title="From the Journal" href="/journal" />
        <ul className="grid gap-4 md:grid-cols-3">
          {(articles as Article[]).map((a) => <li key={a.slug}><ArticleCard article={a} /></li>)}
        </ul>
      </section>

      <section aria-label="Why Felimon’s" className="border-y border-line bg-white">
        <div className="wrap py-10 md:py-14">
          <Heading title="Why Felimon’s" />
          <ul className="grid grid-cols-2 gap-5 md:gap-8 lg:grid-cols-4">
            {why.map(([Icon, title, text]) => (
              <li key={title}>
                <Icon className="text-gold-dark" size={32} strokeWidth={1.5} />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-stone">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Felimon’s Rewards" className="on-ink bg-ink text-paper">
        <div className="wrap grid items-center gap-10 py-10 md:py-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-gold">Felimon’s Rewards</p>
            <h2 className="display mt-2 text-3xl md:text-5xl">Your card for better prices</h2>
            <p className="mt-3 max-w-md text-paper/75">Free to join. Members get {siteConfig.memberDiscount * 100}% off select full-priced items and earn 1 point for every ₱100 spent.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/account?tab=register" className="btn btn-accent">Get your card</Link>
              <Link href="/rewards" className="btn !border-paper text-paper hover:bg-paper hover:!text-ink">How it works</Link>
            </div>
          </div>
          <RewardsCard />
        </div>
      </section>

      <section className="wrap grid items-center gap-6 py-10 md:py-16 lg:grid-cols-2">
        <div>
          <h2 className="display text-3xl md:text-5xl">First pair? Take {siteConfig.welcomeDiscount * 100}% off.</h2>
          <p className="mt-3 text-stone">Join the list for restocks, new arrivals and member offers.</p>
        </div>
        <Newsletter id="home-email" />
      </section>
    </>
  );
}
