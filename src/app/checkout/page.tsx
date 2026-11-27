import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";

export const metadata: Metadata = { title: "Checkout", description: "Complete your Felimon’s order.", robots: { index: false } };

export default function Page() {
  return <Checkout />;
}
