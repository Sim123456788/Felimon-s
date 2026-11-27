"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { formatPeso } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { priceCart } from "@/lib/pricing";
import { ProductPhoto } from "./ProductPhoto";

export function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center border border-line bg-white" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className="icon-btn disabled:opacity-30" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={14} /></button>
      <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">{value}</span>
      <button type="button" className="icon-btn disabled:opacity-30" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={14} /></button>
    </div>
  );
}

export function CartLines() {
  const cart = useStore((s) => s.cart);
  const setQty = useStore((s) => s.setQty);
  const removeLine = useStore((s) => s.removeLine);
  return (
    <ul className="divide-y divide-line">
      {cart.map((l) => (
        <li key={l.id} className="flex gap-3 py-4">
          <Link href={`/products/${l.handle}?color=${encodeURIComponent(l.color)}`} className="shrink-0 self-start bg-white" onClick={() => useStore.setState({ cartOpen: false })}>
            <ProductPhoto image={l.image} label={`${l.vendor} ${l.name} in ${l.color}`} className="h-20 w-24" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <p className="eyebrow text-stone">{l.vendor}</p>
                <p className="text-sm font-medium">{l.name}</p>
                <p className="text-xs text-stone">{l.color} · {l.size}</p>
              </div>
              <p className="text-sm font-semibold">{formatPeso(l.price * l.qty)}</p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <Stepper value={l.qty} max={l.max} onChange={(n) => setQty(l.id, n)} label={l.name} />
              <button type="button" className="icon-btn text-stone hover:text-sale" aria-label={`Remove ${l.name}`} onClick={() => removeLine(l.id)}><Trash2 size={16} /></button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ShippingProgress({ totals }: { totals: ReturnType<typeof priceCart> }) {
  if (!totals.needsShipping) return <p className="text-sm">Digital items: no delivery fee.</p>;
  return (
    <div>
      <p className="text-sm font-medium" aria-live="polite">
        {totals.freeShipping ? "You’ve unlocked free delivery." : `You’re ${formatPeso(totals.remainingForFreeShipping)} away from free delivery`}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Progress to free delivery" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(totals.shippingProgress * 100)}>
        <div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${totals.shippingProgress * 100}%` }} />
      </div>
    </div>
  );
}

export function Summary({ totals, showShipping = false }: { totals: ReturnType<typeof priceCart>; showShipping?: boolean }) {
  return (
    <dl className="space-y-1 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{formatPeso(totals.subtotal)}</dd></div>
      {totals.discountLines.map(([label, amount]) => (
        <div key={label} className="flex justify-between text-gold-dark"><dt>{label}</dt><dd>−{formatPeso(amount)}</dd></div>
      ))}
      {showShipping && (
        <div className="flex justify-between"><dt>Delivery</dt><dd>{totals.shipping ? formatPeso(totals.shipping) : "Free"}</dd></div>
      )}
      <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
        <dt>{showShipping ? "Total" : "Estimated total"}</dt>
        <dd>{formatPeso(showShipping ? totals.total : totals.total - totals.shipping)}</dd>
      </div>
    </dl>
  );
}
