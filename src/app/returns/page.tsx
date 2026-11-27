import type { Metadata } from "next";
import { Page, Prose } from "@/components/Page";
import { RETURNS, POLICY_UPDATED } from "@/lib/legal";

export const metadata: Metadata = { title: "Returns & Exchanges", description: "How exchanges, returns and refunds work." };

export default function ReturnsAndExchangesPage() {
  return (
    <Page narrow title="Returns & Exchanges" intro="How exchanges, returns and refunds work." updated={POLICY_UPDATED}>
      <Prose sections={RETURNS} />
    </Page>
  );
}
