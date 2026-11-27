import type { Metadata } from "next";
import { Page, Prose } from "@/components/Page";
import { SHIPPING, POLICY_UPDATED } from "@/lib/legal";

export const metadata: Metadata = { title: "Shipping Policy", description: "Delivery options, fees and timing for orders shipped from Iloilo City." };

export default function ShippingPolicyPage() {
  return (
    <Page narrow title="Shipping Policy" intro="Delivery options, fees and timing for orders shipped from Iloilo City." updated={POLICY_UPDATED}>
      <Prose sections={SHIPPING} />
    </Page>
  );
}
