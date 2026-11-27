import type { Metadata } from "next";
import Link from "next/link";
import { Page, Prose } from "@/components/Page";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = { title: "About Us", description: "Felimon’s is a sneaker store from Iloilo City built on authentic pairs, honest prices and friendly service." };

export default function AboutPage() {
  return (
    <Page narrow title="About Us" intro="A sneaker store from Iloilo City, built on authentic pairs, honest prices and friendly service.">
      <Prose sections={[
        ["Where we stand", "A good pair of shoes carries you to school, to work and onto the court. We want finding that pair to be easy and fair, whether you live in Iloilo City or anywhere else in the Philippines."],
        ["What we promise", ["Authentic products only", "Clear, honest pricing", "Friendly help with sizing and orders", "Nationwide delivery from Iloilo City, or free pickup at our store"]],
        ["Who we serve", "Anyone looking for a dependable pair, from everyday classics to trail runners."],
        ["Visit us", `${siteConfig.address}. ${siteConfig.hours}.`],
      ]} />
      <Link href="/stores" className="btn btn-primary mt-8">Find the store</Link>
    </Page>
  );
}
