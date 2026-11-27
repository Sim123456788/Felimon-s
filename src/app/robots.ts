import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/siteConfig";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account", "/cart", "/checkout", "/wishlist", "/search", "/pay", "/mailbox", "/api"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
