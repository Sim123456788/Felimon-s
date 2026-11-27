import Link from "next/link";

export function Breadcrumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-stone">
      <ol className="flex flex-wrap items-center gap-2">
        {([["Home", "/"], ...items] as [string, string?][]).map(([label, href], i) => (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {href ? <Link href={href} className="py-2 hover:underline">{label}</Link> : <span aria-current="page">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
