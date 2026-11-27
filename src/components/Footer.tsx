import Image from "next/image";
import Link from "next/link";
import { FOOTER_COLUMNS } from "@/lib/nav";
import { siteConfig } from "@/lib/siteConfig";
import { Newsletter } from "./Forms";

const socials = [
  { label: "Facebook", href: siteConfig.facebook, d: "M14 8h3V4h-3c-2.8 0-5 2.200-5 5v2H6v4h3v7h4v-7h3l1-4h-4V9c0-.6.4-1 1-1z" },
  { label: "Instagram", href: siteConfig.instagram, d: "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm0 2a2 2 0 110 4 2 2 0 010-4zm5-4a1 1 0 100 2 1 1 0 000-2z" },
  { label: "TikTok", href: siteConfig.tiktok, d: "M14 3h3c.3 2.4 1.8 4 4 4.300v3.100c-1.500 0-2.900-.5-4-1.300v6.400a5.500 5.500 0 11-5.500-5.500h.8v3.200a2.400 2.400 0 101.700 2.300z" },
];

export function Footer() {
  return (
    <footer className="on-ink border-t-2 border-gold bg-ink text-paper">
      <div className="wrap grid grid-cols-2 gap-x-4 gap-y-8 py-10 md:grid-cols-3 md:gap-10 md:py-14 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1.6fr]">
        <div className="col-span-2 md:col-span-1">
          <Image src="/brand/felimons-logo-reversed.svg" alt="Felimon’s Footwear" width={720} height={200} unoptimized className="h-14 w-auto" />
          <p className="mt-4 max-w-xs text-sm opacity-75">Your local sneaker destination for authentic pairs, honest prices and friendly service.</p>
          <ul className="mt-4 flex gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} aria-label={s.label} target="_blank" rel="noreferrer" className="icon-btn border border-paper/25 hover:border-gold hover:text-gold">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" fillRule="evenodd" aria-hidden><path d={s.d} /></svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {FOOTER_COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="eyebrow text-gold">{c.title}</h2>
            <ul className="mt-3">
              {c.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-flex min-h-11 items-center text-sm opacity-80 hover:text-gold hover:opacity-100 md:min-h-9">{l.label}</Link></li>)}
            </ul>
          </nav>
        ))}
        <div className="col-span-2 md:col-span-2 xl:col-span-1">
          <h2 className="eyebrow mb-3 text-gold">Newsletter</h2>
          <Newsletter id="footer-email" dark />
        </div>
      </div>
      <div className="border-t border-paper/15">
        <div className="wrap flex flex-col items-center justify-between gap-4 py-6 text-xs md:flex-row">
          <ul aria-label="Accepted payment methods" className="flex flex-wrap justify-center gap-2">
            {["GCash", "Maya", "Visa", "Mastercard", "COD"].map((p) => <li key={p} className="border border-paper/30 px-3 py-1.5 font-semibold">{p}</li>)}
          </ul>
          <p className="opacity-70">© 2026 Felimon’s. All rights reserved.</p>
          <p className="opacity-70">Proudly from Iloilo City, Philippines.</p>
        </div>
      </div>
    </footer>
  );
}
