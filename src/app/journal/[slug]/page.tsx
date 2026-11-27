import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page, Prose } from "@/components/Page";
import articles from "@/data/articles.json";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

const all = articles as Article[];
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => all.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = all.find((x) => x.slug === slug);
  return a ? { title: a.title, description: a.excerpt, openGraph: { type: "article", title: a.title, description: a.excerpt } } : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = all.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <Page title={a.title} intro={`${a.category} · ${formatDate(a.date)}`} crumbs={[["Journal", "/journal"], [a.title]]} narrow>
      <Image src={a.image} alt="" width={1200} height={800} priority className="photo-tile aspect-[16/10] w-full border border-line object-contain p-6" />
      <p className="mt-6 text-lg">{a.excerpt}</p>
      <Prose sections={a.sections.map((s) => [s.heading, s.body])} />
      <Link href="/journal" className="btn btn-secondary mt-8">← More from the Journal</Link>
    </Page>
  );
}
