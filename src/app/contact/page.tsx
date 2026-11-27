import type { Metadata } from "next";
import { InquiryForm } from "@/components/InquiryForm";
import { Page } from "@/components/Page";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = { title: "Contact Us", description: "Reach the Felimon’s team about orders, sizing or stores." };

export default function ContactPage() {
  return (
    <Page title="Contact Us" intro="We are happy to help with orders, sizing and anything else.">
      <dl className="mb-6 grid gap-3 text-sm md:grid-cols-3">
        {[["Visit", `${siteConfig.address} · ${siteConfig.hours}`], ["Call", siteConfig.phone], ["Email", siteConfig.email]].map(([k, v]) => (
          <div key={k} className="border border-line bg-white p-4"><dt className="eyebrow text-gold-dark">{k}</dt><dd className="mt-1">{v}</dd></div>
        ))}
      </dl>
      <InquiryForm type="contact" />
    </Page>
  );
}
