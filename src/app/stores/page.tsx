import type { Metadata } from "next";
import { Stores } from "@/components/Stores";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Store Locator", description: "Find Felimon’s in Iloilo City: address, opening hours and directions." };

export default function StoresPage() {
  return (
    <Page title="Store Locator" intro="Visit us in Iloilo City, or order online for free store pickup.">
      <Stores />
    </Page>
  );
}
