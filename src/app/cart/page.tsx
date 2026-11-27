import type { Metadata } from "next";
import { CartPage } from "@/components/CartPage";
import { Suggestions } from "@/components/Suggestions";

export const metadata: Metadata = { title: "Your Bag", description: "Review your Felimon’s bag, delivery estimate and order summary.", robots: { index: false } };

export default function Page() {
  return (
    <>
      <CartPage />
      <Suggestions />
    </>
  );
}
