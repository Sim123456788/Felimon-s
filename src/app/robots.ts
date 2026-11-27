import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";

export default function robots(): MetadataRoute.Robots {
  // Keep search engines away while the store still has test payments and placeholder details.
  if (siteConfig.testMode) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account", "/cart", "/checkout", "/wishlist", "/search", "/pay", "/mailbox", "/api"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
