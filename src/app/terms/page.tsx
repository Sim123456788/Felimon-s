import type { Metadata } from "next";
import { Page, Prose } from "@/components/Page";
import { TERMS, POLICY_UPDATED } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of Service", description: "The rules for using the Felimon’s online store and buying from us." };

export default function TermsOfServicePage() {
  return (
    <Page narrow title="Terms of Service" intro="The rules for using the Felimon’s online store and buying from us." updated={POLICY_UPDATED}>
      <Prose sections={TERMS} />
    </Page>
  );
}
