import type { Metadata } from "next";
import { Page, Prose } from "@/components/Page";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = { title: "Careers", description: "Love sneakers and good service? Here is how to join the team." };

export default function CareersPage() {
  return (
    <Page narrow title="Careers" intro="Love sneakers and good service? Here is how to join the team.">
      <Prose sections={[
        ["Store crew (sample role)", "Help customers find their fit, keep the floor tidy and care about the details."],
        ["Online fulfilment (sample role)", "Check, pack and dispatch orders accurately and on time."],
        ["How to apply", `Send your resume and the role you want to ${siteConfig.email}. These listings are placeholders.`],
      ]} />
      <p className="mt-8 text-sm text-stone">Questions? Email {siteConfig.email}.</p>
    </Page>
  );
}
