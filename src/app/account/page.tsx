import type { Metadata } from "next";
import { Suspense } from "react";
import { Account } from "@/components/Account";
import { Page as ContentPage } from "@/components/Page";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "My Account", description: "Login or register to see orders, addresses, wishlist and rewards.", robots: { index: false } };

export default async function Page() {
  const products = await getProducts();
  return (
    <ContentPage title="My Account">
      <Suspense><Account products={products} /></Suspense>
    </ContentPage>
  );
}
