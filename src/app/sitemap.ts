import type { MetadataRoute } from "next";
import articles from "@/data/articles.json";
import { COLLECTIONS } from "@/lib/collections";
import { getProducts } from "@/lib/data";
import { siteConfig } from "@/lib/siteConfig";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/brands", "/careers", "/contact", "/credits", "/faqs", "/journal", "/privacy", "/returns", "/rewards", "/shipping", "/size-chart", "/stores", "/team-sales", "/terms", "/track-order"];
  const paths = [
    ...pages,
    ...COLLECTIONS.map((c) => `/collections/${c.slug}`),
    ...(await getProducts()).map((p) => `/products/${p.handle}`),
    ...articles.map((a) => `/journal/${a.slug}`),
  ];
  return paths.map((path) => ({ url: `${siteConfig.url}${path}` }));
}
