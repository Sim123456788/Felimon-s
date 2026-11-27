import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/types";

export function ArticleCard({ article: a }: { article: Article }) {
  return (
    <Link href={`/journal/${a.slug}`} className="group flex h-full flex-col border border-line bg-white">
      <span className="photo-tile block aspect-[16/10] overflow-hidden p-4">
        <Image src={a.image} alt="" width={900} height={600} sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full object-contain" />
      </span>
      <span className="flex flex-1 flex-col gap-2 p-4">
        <span className="eyebrow text-gold-dark">{a.category}</span>
        <span className="text-lg font-semibold leading-snug">{a.title}</span>
        <span className="line-clamp-2 text-sm text-stone">{a.excerpt}</span>
        <span className="mt-auto pt-2 text-sm font-semibold">Read more →</span>
      </span>
    </Link>
  );
}
