import type { Metadata } from "next";
import { Wishlist } from "@/components/Account";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Suggestions } from "@/components/Suggestions";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Wishlist", description: "Pairs you saved for later.", robots: { index: false } };

export default async function Page() {
  const products = await getProducts();
  return (
    <>
    <div className="wrap py-4">
      <Breadcrumbs items={[["Wishlist"]]} />
      <h1 className="display my-4 text-4xl">Wishlist</h1>
      <Wishlist products={products} />
    </div>
    <Suggestions />
    </>
  );
}
