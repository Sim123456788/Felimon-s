import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "Team Sales", description: "Outfit your team with footwear and gear. Send a bulk order inquiry." };

export default function TeamSalesPage() {
  return (
    <Page title="Team Sales" intro="Outfit your whole squad, from barangay leagues to school teams. Tell us the sport and quantity, and our Iloilo City team will prepare a quote.">
      <ol className="mb-6 grid gap-3 md:grid-cols-3">
        {["Send your inquiry", "Review your quote and sizes", "Receive your team’s gear"].map((s, i) => (
          <li key={s} className="bg-ink p-5 text-paper"><span className="display text-3xl text-gold">0{i + 1}</span><p className="mt-1 text-sm">{s}</p></li>
        ))}
      </ol>
      <InquiryForm type="team" />
    </Page>
  );
}
