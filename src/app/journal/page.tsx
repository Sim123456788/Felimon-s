import type { Metadata } from "next";
import { ArticleCard } from "@/components/ArticleCard";
import { Page } from "@/components/Page";
import articles from "@/data/articles.json";
import type { Article } from "@/lib/types";

export const metadata: Metadata = { title: "Journal", description: "Sneaker care, sizing help and styling ideas from Felimon’s." };

export default function JournalPage() {
  return (
    <Page title="Journal" intro="Care, fit and style notes.">
      <ul className="grid gap-4 md:grid-cols-3">{(articles as Article[]).map((a) => <li key={a.slug}><ArticleCard article={a} /></li>)}</ul>
    </Page>
  );
}
