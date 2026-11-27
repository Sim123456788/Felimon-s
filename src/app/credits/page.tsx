import type { Metadata } from "next";
import Image from "next/image";
import { Page } from "@/components/Page";
import { CREDITS } from "@/lib/credits";

export const metadata: Metadata = { title: "Photo Credits", description: "Credits and licences for the product photos used in this store." };

export default function CreditsPage() {
  return (
    <Page title="Photo Credits" intro="These product photos were shared by their creators under open licences. They have been resized and their backgrounds removed. Brand names and logos belong to their owners.">
      <ul className="grid gap-3 md:grid-cols-2">
        {Object.entries(CREDITS).map(([file, c]) => (
          <li key={file} className="flex gap-3 border border-line bg-white p-3 text-sm">
            <Image src={`/products/${file}.webp`} alt="" width={96} height={96} className="photo-tile h-24 w-24 shrink-0 object-contain p-1" />
            <p className="min-w-0 break-words">
              <a href={c.source} target="_blank" rel="noreferrer" className="font-semibold underline">{c.title}</a><br />
              by {c.artist}<br />
              {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline">{c.license}</a> : c.license}
            </p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
