"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatDate, formatPeso } from "@/lib/format";
import { siteConfig } from "@/lib/siteConfig";
import { api, useStore } from "@/lib/store";
import type { Address, Order, Product, User } from "@/lib/types";
import { Field, useFormCheck } from "./Forms";
import { OrderItems, STATUS_LABEL } from "./OrderViews";
import { ProductGrid } from "./ProductCard";
import { RewardsCard } from "./RewardsCard";

const TABS = [["orders", "Order history"], ["addresses", "Saved addresses"], ["wishlist", "Wishlist"], ["rewards", "Rewards"]] as const;
const setTab = (tab: string) => window.history.pushState(null, "", `?tab=${tab}`);

export function Wishlist({ products }: { products: Product[] }) {
  const wishlist = useStore((s) => s.wishlist);
  const hydrated = useStore((s) => s.hydrated);
  const saved = wishlist.map((h) => products.find((p) => p.handle === h)).filter((p): p is Product => Boolean(p));
  if (!hydrated) return <p role="status">Loading your wishlist…</p>;
  if (!saved.length)
    return (
      <div className="border border-line bg-white p-10 text-center">
        <p>Nothing saved yet. Tap the heart on any pair to keep it here.</p>
        <Link href="/collections/all" className="btn btn-primary mt-5">Browse shoes</Link>
      </div>
    );
  return <ProductGrid products={saved} />;
}

function AuthForms({ register }: { register: boolean }) {
  const setUser = useStore((s) => s.setUser);
  const notify = useStore((s) => s.notify);
  const { errors, check, setErrors } = useFormCheck();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
    <div>
      <div role="group" aria-label="Account form" className="grid grid-cols-2">
        {[["login", "Login"], ["register", "Register"]].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={(id === "register") === register} onClick={() => { setTab(id); setError(""); }} className={`eyebrow min-h-12 border-b-2 ${(id === "register") === register ? "border-gold" : "border-line text-stone"}`}>{label}</button>
        ))}
      </div>
      <form key={String(register)} noValidate className="grid gap-3 border border-t-0 border-line bg-white p-5" onSubmit={async (e) => {
        const v = check(e);
        if (!v) return;
        setBusy(true);
        setError("");
        try {
          const res = await api<{ user: User; preview?: string }>(`/api/auth/${register ? "register" : "login"}`, v);
          setUser(res.user);
          notify(register ? `Welcome, ${res.user.name.split(" ")[0]}!` : `Welcome back, ${res.user.name.split(" ")[0]}!`);
          setTab("orders");
        } catch (err) {
          const { message, field } = err as Error & { field?: string };
          if (field) setErrors({ [field]: message });
          else setError(message);
        }
        setBusy(false);
      }}>
        {siteConfig.testMode && <p className="bg-paper p-3 text-xs">Test mode: this is a trial store and accounts may be reset. Use a made-up password you don’t use anywhere else.</p>}
        {register && <Field label="Full name" name="name" required autoComplete="name" maxLength={100} error={errors.name} />}
        <Field label="Email" name="email" type="email" required autoComplete="email" error={errors.email} />
        <Field label="Password" name="password" type="password" required minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"} error={errors.password} hint={register ? "At least 8 characters" : undefined} />
        {error && <p role="alert" className="text-sm text-sale">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Login"}</button>
        {register && <p className="text-xs text-stone">By creating an account you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>. New members can use {siteConfig.welcomeCode} for {siteConfig.welcomeDiscount * 100}% off a first online order.</p>}
      </form>
    </div>
    <aside aria-label="Member benefits" className="on-ink bg-ink p-6 text-paper md:p-8">
      <RewardsCard />
      <ul className="mt-6 space-y-2 text-sm">
        {[`${siteConfig.memberDiscount * 100}% off select full-priced items`, "1 point for every ₱100 you spend", "Order history and saved addresses", "Faster checkout next time"].map((t) => (
          <li key={t} className="flex gap-3"><Check size={18} className="shrink-0 text-gold" />{t}</li>
        ))}
      </ul>
    </aside>
    </div>
  );
}

type AccountOrder = Order & { payUrl?: string };

export function Account({ products }: { products: Product[] }) {
  const tab = useSearchParams().get("tab") ?? "orders";
  const { user, authChecked, setUser, refreshUser, notify } = useStore();
  const [orders, setOrders] = useState<AccountOrder[] | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);

  useEffect(() => {
    if (!user) return;
    refreshUser();
    fetch("/api/orders", { cache: "no-store" }).then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).catch(() => setOrders([]));
    fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()).then((d) => setAddresses(d.addresses ?? [])).catch(() => {});
    // Only reload when a different person signs in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  if (!authChecked) return <p role="status">Loading your account…</p>;
  if (!user) return <AuthForms register={tab === "register"} />;
  const current = TABS.some(([id]) => id === tab) ? tab : "orders";
  const toNext = 500 - (user.points % 500);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>Signed in as <strong>{user.name}</strong> ({user.email})</p>
        <button type="button" className="btn btn-secondary" onClick={async () => {
          await api("/api/auth/logout", {}).catch(() => {});
          setUser(null);
          notify("You’re signed out.");
          setTab("login");
        }}>Sign out</button>
      </div>
      <nav aria-label="Account sections" className="my-6 flex overflow-x-auto border-b border-line">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" aria-current={current === id ? "page" : undefined} onClick={() => setTab(id)} className={`eyebrow min-h-12 shrink-0 border-b-2 px-4 ${current === id ? "border-gold" : "border-transparent text-stone"}`}>{label}</button>
        ))}
      </nav>
      {current === "orders" && (orders === null ? <p role="status">Loading orders…</p> : orders.length ? (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.number} className="border border-line bg-white p-4">
              <details>
                <summary className="flex min-h-11 flex-wrap items-center justify-between gap-2">
                  <strong>{o.number}</strong>
                  <span className="text-sm text-stone">{formatDate(o.placedAt)}</span>
                  <span className={`text-xs font-semibold uppercase ${o.status === "cancelled" ? "text-stone" : o.status.startsWith("awaiting") ? "text-sale" : "text-gold-dark"}`}>{STATUS_LABEL[o.status]}</span>
                  <span>{formatPeso(o.total)}</span>
                </summary>
                <div className="mt-3">
                  <OrderItems order={o} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {o.payUrl && <Link href={o.payUrl} className="btn btn-accent">Complete payment</Link>}
                    {o.status !== "cancelled" && <Link href={`/track-order?order=${o.number}`} className="btn btn-secondary">Track order</Link>}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      ) : <p className="text-stone">No orders yet. <Link href="/collections/all" className="underline">Start shopping</Link>.</p>)}
      {current === "addresses" && (addresses.length ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {addresses.map((a, i) => (
            <li key={`${a.street}${a.zip}`} className="border border-line bg-white p-4 text-sm">
              <strong>{a.name}</strong><br />{a.street}, {a.barangay}<br />{a.city}, {a.province} {a.zip}<br />{a.phone}
              <button type="button" className="mt-2 block min-h-11 underline" onClick={async () => {
                const res = await api<{ addresses: Address[] }>("/api/account/addresses", { index: i }, "DELETE").catch(() => null);
                if (res) setAddresses(res.addresses);
              }}>Remove</button>
            </li>
          ))}
        </ul>
      ) : <p className="text-stone">Addresses you use at checkout are saved here.</p>)}
      {current === "wishlist" && <Wishlist products={products} />}
      {current === "rewards" && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <RewardsCard />
          <div className="border border-line bg-white p-6">
            <p className="eyebrow text-gold-dark">Points balance</p>
            <p className="display mt-1 text-6xl">{user.points}</p>
            <div className="mt-4 h-2 bg-line"><div className="h-full bg-gold" style={{ width: `${((500 - toNext) / 500) * 100}%` }} /></div>
            <p className="mt-2 text-sm">{toNext} points to your next reward. You earn 1 point for every ₱100 on paid orders.</p>
            <p className="mt-2 text-sm text-stone">Show the barcode on the back of your card at the Iloilo City store.</p>
            <Link href="/rewards" className="btn btn-primary mt-4">How rewards work</Link>
          </div>
        </div>
      )}
    </>
  );
}

