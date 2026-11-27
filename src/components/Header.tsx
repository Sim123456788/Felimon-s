"use client";

import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { NAV } from "@/lib/nav";
import { useStore } from "@/lib/store";
import { Dialog } from "./Dialog";

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span key={n} className="absolute right-0 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">
      {n}
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [shrunk, setShrunk] = useState(false);
  const [menu, setMenu] = useState<number | null>(null);
  const [drawer, setDrawer] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const count = useStore((s) => s.cart.reduce((n, l) => n + l.qty, 0));
  const wishes = useStore((s) => s.wishlist.length);
  const user = useStore((s) => s.user);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);

  useEffect(() => {
    // Two thresholds stop the header flickering around a single scroll position.
    const onScroll = () => setShrunk((was) => window.scrollY > (was ? 40 : 90));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenu(null);
    setDrawer(false);
  }, [pathname]);

  const show = (i: number | null, delay = 0) => {
    clearTimeout(closeTimer.current);
    clearTimeout(openTimer.current);
    openTimer.current = setTimeout(() => setMenu(i), delay);
  };
  const hideSoon = () => {
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setMenu(null), 180);
  };

  const onNavKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape" && menu !== null) {
      clearTimeout(openTimer.current);
      setMenu(null);
      e.currentTarget.querySelector<HTMLElement>(`[data-nav="${menu}"]`)?.focus();
    }
  };

  const active = menu === null ? null : NAV[menu];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper" onMouseLeave={hideSoon} onKeyDown={onNavKey}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hideSoon(); }}>
      <div className={`wrap flex items-center gap-2 transition-[height] duration-200 ${shrunk ? "h-14 lg:h-16" : "h-16 lg:h-20"}`}>
        <button type="button" className="icon-btn -ml-2 lg:!hidden" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu /></button>
        <Link href="/" className="shrink-0" aria-label="Felimon’s home" onMouseEnter={() => show(null)}>
          <Image src="/brand/felimons-logo-primary.svg" alt="Felimon’s Footwear" width={720} height={200} priority unoptimized className="h-9 w-auto lg:h-11" />
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 justify-center self-stretch lg:flex">
          <ul className="flex items-stretch">
            {NAV.map((item, i) => (
              <li key={item.label} className="flex" onMouseEnter={() => show(item.columns ? i : null, menu === null ? 90 : 0)}>
                <Link
                  href={item.href}
                  data-nav={i}
                  aria-expanded={item.columns ? menu === i : undefined}
                  aria-controls={item.columns && menu === i ? "mega-menu" : undefined}
                  onFocus={() => show(item.columns ? i : null)}
                  onClick={() => show(null)}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowDown" || !item.columns) return;
                    e.preventDefault();
                    show(i);
                    setTimeout(() => document.querySelector<HTMLElement>("#mega-menu a")?.focus(), 30);
                  }}
                  className={`flex items-center border-b-2 px-2 text-[13px] font-semibold uppercase tracking-wide xl:px-4 ${item.sale ? "text-sale" : ""} ${menu === i ? "border-gold" : "border-transparent"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center" onMouseEnter={() => show(null)}>
          <Link href="/rewards" className="gold-rule mr-3 hidden text-xs font-semibold xl:inline">Felimon’s Rewards</Link>
          <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearchOpen(true)}><Search size={20} /></button>
          <Link href="/account" className="icon-btn !hidden items-center justify-center gap-1 text-xs font-semibold md:!flex" aria-label={user ? "My Account" : "Login or register"}>
            <User size={20} />
            <span className="hidden 2xl:inline">{user ? "My Account" : "Login / Register"}</span>
          </Link>
          <Link href="/wishlist" className="icon-btn" aria-label={`Wishlist, ${wishes} saved`}><Heart size={20} /><Badge n={wishes} /></Link>
          <button type="button" className="icon-btn -mr-2" aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setCartOpen(true)}>
            <ShoppingBag size={20} /><Badge n={count} />
          </button>
        </div>
      </div>

      {active?.columns && (
        <>
          <div id="mega-menu" className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-xl lg:block" onMouseEnter={() => show(menu)}>
            <div className="wrap grid grid-cols-5 gap-8 py-10">
              {active.columns.map((c) => (
                <div key={c.title}>
                  <Link href={c.href} onClick={() => show(null)} className="eyebrow text-gold-dark">{c.title}</Link>
                  <ul className="mt-4 space-y-1">
                    {c.links.map((l) => (
                      <li key={l.label}><Link href={l.href} onClick={() => show(null)} className="inline-block py-1.5 text-sm hover:underline hover:decoration-gold hover:underline-offset-4">{l.label}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
              {active.feature && (
                <Link href={active.feature.href} onClick={() => show(null)} className="group flex flex-col justify-end bg-paper p-4">
                  <span className="photo-tile mb-3 block aspect-[4/3] overflow-hidden p-3"><Image src={active.feature.image} alt="" width={640} height={480} className="h-full w-full object-contain" /></span>
                  <span className="display text-lg">{active.feature.title}</span>
                  <span className="text-xs text-stone">{active.feature.text} →</span>
                </Link>
              )}
            </div>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-full -z-10 hidden h-screen bg-ink/30 lg:block" />
        </>
      )}

      <Dialog open={drawer} onClose={() => setDrawer(false)} label="Menu" className="drawer drawer-left">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-2">
            <Image src="/brand/felimons-logo-primary.svg" alt="Felimon’s Footwear" width={720} height={200} unoptimized className="h-9 w-auto" />
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setDrawer(false)}><X /></button>
          </div>
          <form role="search" className="border-b border-line p-4" onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get("q")?.toString().trim();
            if (!q) return;
            setDrawer(false);
            router.push(`/search?q=${encodeURIComponent(q)}`);
          }}>
            <label htmlFor="menu-search" className="sr-only">Search products</label>
            <input id="menu-search" name="q" type="search" placeholder="Search products" className="field" />
          </form>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4">
            {NAV.map((item) =>
              item.columns ? (
                <details key={item.label} name="mobile-nav" className="group border-b border-line">
                  <summary className={`flex min-h-12 list-none items-center justify-between text-sm font-semibold uppercase ${item.sale ? "text-sale" : ""}`}>
                    {item.label}<ChevronDown size={18} className="transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="space-y-3 pb-4">
                    <Link href={item.href} onClick={() => setDrawer(false)} className="flex min-h-11 items-center text-sm font-semibold">All {item.label}</Link>
                    {item.columns.map((c) => (
                      <div key={c.title}>
                        <p className="eyebrow text-gold-dark">{c.title}</p>
                        {c.links.map((l) => (
                          <Link key={l.label} href={l.href} onClick={() => setDrawer(false)} className="flex min-h-11 items-center text-sm">{l.label}</Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </details>
              ) : (
                <Link key={item.label} href={item.href} onClick={() => setDrawer(false)} className="flex min-h-12 items-center border-b border-line text-sm font-semibold uppercase">{item.label}</Link>
              ),
            )}
          </nav>
          <div className="on-ink grid gap-1 bg-ink p-4 text-sm text-paper">
            <Link href="/account" onClick={() => setDrawer(false)} className="flex min-h-11 items-center gap-2"><User size={18} />{user ? "My Account" : "Login / Register"}</Link>
            <Link href="/rewards" onClick={() => setDrawer(false)} className="gold-rule flex min-h-11 items-center">Felimon’s Rewards</Link>
          </div>
        </div>
      </Dialog>
    </header>
  );
}
