import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import faqs from "@/data/faqs.json";

export const metadata: Metadata = { title: "FAQs", description: "Answers about orders, delivery, payments, sizing and rewards." };

export default function FaqsPage() {
  return (
    <Page title="FAQs" intro="Quick answers to common questions." narrow>
      {[...new Set(faqs.map((f) => f.group))].map((group) => (
        <section key={group} className="mb-8">
          <h2 className="eyebrow mb-2 text-gold-dark">{group}</h2>
          {faqs.filter((f) => f.group === group).map((f) => (
            <details key={f.q} className="group border-b border-line bg-white px-4">
              <summary className="flex min-h-14 list-none items-center justify-between gap-3 text-sm font-semibold">{f.q}<ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" /></summary>
              <p className="pb-4 text-sm leading-7 text-stone">{f.a}</p>
            </details>
          ))}
        </section>
      ))}
      <Link href="/contact" className="btn btn-primary">Still need help? Contact us</Link>
    </Page>
  );
}
