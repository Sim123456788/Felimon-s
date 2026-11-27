import { hasProducts } from "./available";
import { brandSlug } from "./catalog";
import { BRANDS } from "./collections";

export interface NavLink { label: string; href: string }
export interface NavColumn { title: string; href: string; links: NavLink[] }
export interface NavItem {
  label: string;
  href: string;
  sale?: boolean;
  columns?: NavColumn[];
  feature?: { title: string; text: string; href: string; image: string };
}

const to = (slug: string, query = "") => `/collections/${slug}${query ? `?${query}` : ""}`;
const links = (slug: string, key: string, items: [string, string][]) =>
  items.map(([label, value]) => ({ label, href: to(slug, `${key}=${value}`) }));

const column = (slug: string, title: string, items: [string, string][], dept: string): NavColumn => ({
  title,
  href: to(slug, `category=${dept}`),
  links: links(slug, "category", items),
});

/** Splits the brand list into up to 4 columns headed by their first-letter range (for example "A to C"). */
function brandColumns(): NavColumn[] {
  const per = Math.max(1, Math.ceil(BRANDS.length / 4));
  return Array.from({ length: Math.ceil(BRANDS.length / per) }, (_, i) => {
    const group = BRANDS.slice(i * per, i * per + per);
    const [a, z] = [group[0][0].toUpperCase(), group[group.length - 1][0].toUpperCase()];
    return { title: a === z ? a : `${a} to ${z}`, href: "/brands", links: group.map((b) => ({ label: b, href: to(brandSlug(b)) })) };
  });
}

const footwearItems: [string, string][] = [["Performance", "performance"], ["Lifestyle", "lifestyle"], ["Slides & Sandals", "slides-sandals"]];
const apparel = (slug: string) =>
  column(slug, "Apparel", [["Tops", "tops"], ["Jerseys", "jerseys"], ["Jackets", "jackets"], ["Shorts", "shorts"], ["Pants", "pants"]], "apparel");
const accessories = (slug: string) =>
  column(slug, "Accessories", [["Headwear", "headwear"], ["Socks", "socks"], ["Bags", "bags"], ["Shoe Cleaners", "shoe-cleaners"]], "accessories");

const adult = (slug: "men" | "women"): NavColumn[] => [
  { title: "Footwear", href: to(slug, "category=footwear"), links: links(slug, "category", footwearItems) },
  apparel(slug),
  accessories(slug),
  {
    title: "Highlights",
    href: to(slug),
    links: [
      { label: "Shop All", href: to(slug) },
      { label: "New Arrivals", href: to("new-arrivals", `gender=${slug}`) },
      { label: "On Sale", href: to("sale", `gender=${slug}`) },
    ],
  },
];

const MENU: NavItem[] = [
  {
    label: "Men", href: to("men"), columns: adult("men"),
    feature: { title: "Trail Ready", text: "Performance pairs", href: to("performance"), image: "/products/speedcross.webp" },
  },
  {
    label: "Women", href: to("women"), columns: adult("women"),
    feature: { title: "Retro Classics", text: "Throwbacks, restocked", href: to("retro-classics"), image: "/products/samba-og.webp" },
  },
  {
    label: "Youth", href: to("youth"),
    columns: [
      { title: "Footwear", href: to("youth", "category=footwear"), links: links("youth", "age", [["Older Kids", "older-kids"], ["Younger Kids", "younger-kids"], ["Toddler", "toddler"]]) },
      apparel("youth"),
      accessories("youth"),
      { title: "Highlights", href: to("youth"), links: [{ label: "Shop All", href: to("youth") }, { label: "Size Finder", href: "/size-chart" }] },
    ],
    feature: { title: "School Ready", text: "Pairs for every school day", href: "/search?q=school+shoes", image: "/products/site-youth.webp" },
  },
  {
    label: "Brands", href: "/brands",
    columns: brandColumns(),
    feature: { title: "All Brands", text: `${BRANDS.length} brands, one store`, href: "/brands", image: "/products/nb-550.webp" },
  },
  {
    label: "Sale", href: to("sale"), sale: true,
    columns: [
      { title: "By price", href: to("sale"), links: [{ label: "Under ₱3,000", href: to("sale", "max=2999") }] },
      { title: "By discount", href: to("sale"), links: [{ label: "Up to 30% off", href: to("sale", "discount=30") }, { label: "Up to 50% off", href: to("sale", "discount=50") }] },
      { title: "Hurry", href: to("sale"), links: [{ label: "Last Pairs", href: to("all", "last=1") }] },
      { title: "Everything", href: to("sale"), links: [{ label: "Shop all sale", href: to("sale") }] },
    ],
    feature: { title: "Slide Deal", text: "Buy 2 slides, save 20%", href: to("slides-sandals"), image: "/products/site-slides.webp" },
  },
  { label: "Team Sales", href: "/team-sales" },
];

/** The menu as shown: links, columns and whole items without products are left out until stock exists. */
export const NAV: NavItem[] = MENU.flatMap((item) => {
  if (!item.columns) return [item];
  if (!hasProducts(item.href)) return [];
  const columns = item.columns.flatMap((c) => {
    const links = c.links.filter((l) => hasProducts(l.href));
    return links.length ? [{ ...c, links }] : [];
  });
  return [{ ...item, columns, feature: item.feature && hasProducts(item.feature.href) ? item.feature : undefined }];
});

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  { title: "Company", links: [["About Us", "/about"], ["Store Locator", "/stores"], ["Team Sales", "/team-sales"], ["Careers", "/careers"], ["Journal", "/journal"], ["Photo Credits", "/credits"]].map(([label, href]) => ({ label, href })) },
  { title: "Customer Care", links: [["Track Your Order", "/track-order"], ["Size Chart", "/size-chart"], ["FAQs", "/faqs"], ["Returns & Exchanges", "/returns"], ["Contact Us", "/contact"]].map(([label, href]) => ({ label, href })) },
  { title: "Policies", links: [["Terms of Service", "/terms"], ["Privacy Policy", "/privacy"], ["Shipping Policy", "/shipping"]].map(([label, href]) => ({ label, href })) },
];
