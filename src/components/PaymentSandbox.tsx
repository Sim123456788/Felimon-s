"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPeso } from "@/lib/format";
import { api, useStore } from "@/lib/store";

interface Props { order: string; token: string; method: string; total: number; email: string; cancelled: boolean }

const BRAND: Record<string, string> = { GCash: "#0b5fd6", Maya: "#0b8a4a", "Credit/Debit Card": "#0b0b0c" };

/** Stands in for the provider's hosted payment page. No card or wallet details are ever asked for. */
export function PaymentSandbox({ order, token, method, total, email, cancelled }: Props) {
  const router = useRouter();
  const removeLines = useStore((s) => s.removeLines);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const act = async (action: "approve" | "decline" | "cancel") => {
    setBusy(action);
    setError("");
    try {
      const res = await api<{ next: string; lineIds?: string[] }>("/api/payments", { order, token, action });
      if (res.lineIds) removeLines(res.lineIds);
      router.push(res.next);
    } catch (e) {
      setError((e as Error).message);
      setBusy("");
    }
  };

  if (cancelled)
    return (
      <div className="border border-line bg-white p-6 text-center">
        <h1 className="display text-2xl">Payment cancelled</h1>
        <p className="mt-2 text-sm text-stone">Order {order} was cancelled. Your bag still has your items.</p>
        <Link href="/checkout" className="btn btn-primary mt-4">Back to checkout</Link>
      </div>
    );

  return (
    <div className="overflow-hidden border border-line bg-white shadow-xl">
      <div className="p-5 text-white" style={{ background: BRAND[method] ?? "#0b0b0c" }}>
        <p className="text-xs font-bold uppercase tracking-widest opacity-80">Test payment page</p>
        <h1 className="mt-1 text-2xl font-bold">{method}</h1>
      </div>
      <div className="space-y-4 p-5">
        <p className="border-l-4 border-gold bg-paper p-3 text-sm">
          <strong>Test mode.</strong> This page stands in for {method}. Nothing is charged, and you don’t need to enter any card, wallet or bank details.
        </p>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-stone">Merchant</dt><dd>Felimon’s, Iloilo City</dd></div>
          <div className="flex justify-between"><dt className="text-stone">Order</dt><dd>{order}</dd></div>
          <div className="flex justify-between"><dt className="text-stone">Receipt to</dt><dd>{email}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-lg font-semibold"><dt>Amount</dt><dd>{formatPeso(total)}</dd></div>
        </dl>
        <p role="alert" className="min-h-5 text-sm text-sale">{error}</p>
        <button type="button" className="btn btn-primary w-full" disabled={Boolean(busy)} onClick={() => act("approve")}>
          <Lock size={16} />{busy === "approve" ? "Processing…" : `Approve test payment · ${formatPeso(total)}`}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-secondary" disabled={Boolean(busy)} onClick={() => act("decline")}>Simulate decline</button>
          <button type="button" className="btn btn-secondary" disabled={Boolean(busy)} onClick={() => act("cancel")}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
