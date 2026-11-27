"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDate } from "@/lib/format";
import { priceCart } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";
import { useStore } from "@/lib/store";
import { Breadcrumbs } from "./Breadcrumbs";
import { CartLines, ShippingProgress, Summary } from "./CartLines";

const inBusinessDays = (days: number) => {
  const d = new Date();
  while (days > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days--;
  }
  return formatDate(d.toISOString());
};

export function PromoCode() {
  const code = useStore((s) => s.code);
  const setCode = useStore((s) => s.setCode);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  if (code)
    return (
      <p className="flex items-center justify-between text-sm">
        <span>Code <strong>{code}</strong> added for full-priced items. First orders only; the best discount per item applies.</span>
        <button type="button" className="min-h-11 underline" onClick={() => setCode("")}>Remove</button>
      </p>
    );
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (value.trim().toUpperCase() !== siteConfig.welcomeCode) return setError("That code isn’t valid.");
      setError("");
      setCode(siteConfig.welcomeCode);
    }}>
      <label htmlFor="promo" className="mb-1 block text-sm font-medium">Promo code</label>
      <div className="flex gap-2">
        <input id="promo" className="field" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={Boolean(error)} aria-describedby="promo-error" />
        <button className="btn btn-secondary">Apply</button>
      </div>
      <p id="promo-error" role="alert" className="mt-1 text-xs text-sale">{error}</p>
    </form>
  );
}

export function EmptyBag() {
  return (
    <div className="border border-line bg-white p-12 text-center">
      <p>Your bag is currently empty.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/collections/all" className="btn btn-primary">Start shopping</Link>
        <Link href="/collections/retro-classics" className="btn btn-secondary">Retro Classics</Link>
        <Link href="/brands" className="btn btn-secondary">Brands</Link>
      </div>
    </div>
  );
}

export function CartPage() {
  const { cart, user, code, hydrated } = useStore();
  const totals = priceCart(cart, { member: Boolean(user), code });
  const [eta, setEta] = useState<string>(siteConfig.delivery[0].id);
  const method = siteConfig.delivery.find((d) => d.id === eta)!;
  const days: Record<string, [number, number]> = { standard: [3, 7], express: [1, 3], pickup: [1, 2] };

  return (
    <div className="wrap py-4 pb-16">
      <Breadcrumbs items={[["Bag"]]} />
      <h1 className="display my-4 text-4xl">Your Bag</h1>
      {!hydrated ? <p role="status">Loading your bag…</p> : !cart.length ? <EmptyBag /> : (
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <ShippingProgress totals={totals} />
            <CartLines />
          </div>
          <aside aria-label="Order summary" className="space-y-4 self-start border border-line bg-white p-5 lg:sticky lg:top-24">
            <h2 className="display text-xl">Order summary</h2>
            {totals.needsShipping && (
              <div>
                <label htmlFor="eta" className="mb-1 block text-sm font-medium">Estimate delivery</label>
                <select id="eta" className="field" value={eta} onChange={(e) => setEta(e.target.value)}>
                  {siteConfig.delivery.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
                <p className="mt-2 text-sm text-stone">Arrives about {inBusinessDays(days[method.id][0])} to {inBusinessDays(days[method.id][1])}.</p>
              </div>
            )}
            <PromoCode />
            <Summary totals={priceCart(cart, { member: Boolean(user), code }, eta)} showShipping />
            <Link href="/checkout" className="btn btn-primary w-full">Checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
