import type { Metadata } from "next";
import { Page, Prose } from "@/components/Page";
import { PRIVACY, POLICY_UPDATED } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy Policy", description: "What personal data we collect, why, and your rights under the Data Privacy Act of 2012." };

export default function PrivacyPolicyPage() {
  return (
    <Page narrow title="Privacy Policy" intro="What personal data we collect, why, and your rights under the Data Privacy Act of 2012." updated={POLICY_UPDATED}>
      <Prose sections={PRIVACY} />
    </Page>
  );
}
