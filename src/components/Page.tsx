import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import { Breadcrumbs } from "./Breadcrumbs";

export function Page({ title, intro, narrow, updated, crumbs, children }: { title: string; intro?: string; narrow?: boolean; updated?: string; crumbs?: [string, string?][]; children: ReactNode }) {
  return (
    <div className="wrap py-4 pb-12 md:pb-20">
      <div className={`mx-auto ${narrow ? "max-w-2xl" : "max-w-5xl"}`}>
        <Breadcrumbs items={crumbs ?? [[title]]} />
        <h1 className="display mt-4 text-4xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-stone">{intro}</p>}
        {updated && <p className="mt-2 text-sm text-stone">Last updated: <time dateTime={updated}>{formatDate(updated)}</time></p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

/** Plain-text sections. A string with blank lines becomes paragraphs; an array becomes a list. */
export function Prose({ sections }: { sections: [string, string | string[]][] }) {
  return (
    <div className="prose-page max-w-2xl">
      {sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {Array.isArray(body) ? <ul>{body.map((b) => <li key={b}>{b}</li>)}</ul> : body.split("\n\n").map((p) => <p key={p}>{p}</p>)}
        </section>
      ))}
    </div>
  );
}
