"use client";

import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { formatDate, formatPeso } from "@/lib/format";
import { api } from "@/lib/store";
import type { Order, OrderStatus } from "@/lib/types";
import { Field, useFormCheck } from "./Forms";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_payment: "Waiting for payment",
  paid: "Paid",
  cod: "Cash on delivery",
  awaiting_transfer: "Waiting for bank transfer",
  cancelled: "Cancelled",
};

export function OrderItems({ order }: { order: Order }) {
  return (
    <div className="text-sm">
      <ul className="divide-y divide-line">
        {order.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-3 py-2"><span>{l.qty} × {l.vendor} {l.name} <span className="text-stone">({l.color}, {l.size})</span></span><span>{formatPeso(l.price * l.qty)}</span></li>
        ))}
      </ul>
      <dl className="mt-2 space-y-1 border-t border-line pt-2">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPeso(order.subtotal)}</dd></div>
        {order.discountLines.map(([label, amount]) => <div key={label} className="flex justify-between text-gold-dark"><dt>{label}</dt><dd>−{formatPeso(amount)}</dd></div>)}
        <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shipping ? formatPeso(order.shipping) : "Free"}</dd></div>
        <div className="flex justify-between border-t border-ink pt-2 font-semibold"><dt>Total ({order.payment})</dt><dd>{formatPeso(order.total)}</dd></div>
      </dl>
    </div>
  );
}

const STAGES = ["Order placed", "Packed", "Shipped", "Out for delivery", "Delivered"];

interface Tracked { number: string; placedAt: string; status: OrderStatus; stage: number; total: number; payment: string; delivery: string }

export function TrackOrder() {
  const initial = useSearchParams().get("order") ?? "";
  const { errors, check } = useFormCheck();
  const [number, setNumber] = useState(initial);
  const [result, setResult] = useState<Tracked | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const stages = result?.delivery === "pickup" ? ["Order placed", "Packed", "Ready for pickup", "Ready for pickup", "Picked up"].filter((s, i, a) => a.indexOf(s) === i) : STAGES;

  return (
    <>
      <form noValidate className="grid gap-3 border border-line bg-white p-5" onSubmit={async (e) => {
        const v = check(e);
        if (!v) return;
        setBusy(true);
        setError("");
        try {
          setResult(await api<Tracked>("/api/orders/track", v));
        } catch (err) {
          setResult(null);
          setError((err as Error).message);
        }
        setBusy(false);
      }}>
        <Field label="Order number" name="order" required placeholder="FLM-123456" value={number} onChange={(e) => setNumber(e.target.value)} error={errors.order} />
        <Field label="Email" name="email" type="email" required autoComplete="email" error={errors.email} />
        <button className="btn btn-primary" disabled={busy}>{busy ? "Checking…" : "Track order"}</button>
      </form>
      <div aria-live="polite" className="mt-6">
        {error && <p className="text-sale">{error}</p>}
        {result && (
          <div className="border border-line bg-white p-5">
            <h2 className="display text-xl">{result.number}</h2>
            <p className="text-sm text-stone">Placed {formatDate(result.placedAt)} · {formatPeso(result.total)} · {STATUS_LABEL[result.status]}</p>
            {result.status === "cancelled" ? (
              <p className="mt-4 font-semibold">This order was cancelled.</p>
            ) : (
              <>
                {(result.status === "awaiting_payment" || result.status === "awaiting_transfer") && (
                  <p className="mt-3 bg-paper p-2 text-sm">We’ll start packing once your {result.payment} payment arrives.</p>
                )}
                <ol className="mt-4">
                  {stages.map((s, i) => (
                    <li key={s} className="flex gap-3" aria-current={i === result.stage ? "step" : undefined}>
                      <span className="flex flex-col items-center">
                        <span className={`grid h-7 w-7 place-items-center rounded-full ${i <= result.stage ? "bg-gold" : "border border-line"}`}>{i <= result.stage && <Check size={14} />}</span>
                        {i < stages.length - 1 && <span className={`h-8 w-0.5 ${i < result.stage ? "bg-gold" : "bg-line"}`} />}
                      </span>
                      <span className={`pt-1 text-sm ${i === result.stage ? "font-bold" : i > result.stage ? "text-stone" : ""}`}>{s}<span className="sr-only">{i <= result.stage ? " (done)" : " (pending)"}</span></span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
