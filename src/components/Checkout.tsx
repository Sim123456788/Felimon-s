"use client";

import { Check, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatPeso } from "@/lib/format";
import { priceCart } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";
import { api, useStore } from "@/lib/store";
import type { Address } from "@/lib/types";
import { Summary } from "./CartLines";
import { EmptyBag, PromoCode } from "./CartPage";
import { Field, useFormCheck } from "./Forms";
import { ProductPhoto } from "./ProductPhoto";

const STEPS = ["Contact and Shipping", "Delivery method", "Payment"];
const blank: Address = { name: "", email: "", phone: "", street: "", barangay: "", city: "", province: "", zip: "" };
const ADDRESS_KEYS = Object.keys(blank);

const payNotes: Record<string, string> = {
  GCash: "You’ll continue to a test GCash page to approve the payment.",
  Maya: "You’ll continue to a test Maya page to approve the payment.",
  "Credit/Debit Card": "You’ll continue to a test card payment page. No card details are asked for.",
  "Cash on Delivery": "Pay the courier in cash when your parcel arrives.",
  "Bank Transfer": "We’ll show transfer instructions after you place the order (test account only).",
};

export function Checkout() {
  const router = useRouter();
  const { cart, user, code, hydrated, setCode, removeLines } = useStore();
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>(blank);
  const [saved, setSaved] = useState<Address[]>([]);
  const [delivery, setDelivery] = useState("standard");
  const [payment, setPayment] = useState("");
  const [payError, setPayError] = useState("");
  const [placing, setPlacing] = useState(false);
  const contact = useFormCheck();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!user) return;
    setAddress((a) => ({ ...a, name: a.name || user.name, email: a.email || user.email }));
    fetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()).then((d) => setSaved(d.addresses ?? [])).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  const totals = priceCart(cart, { member: Boolean(user), code }, delivery);
  const pickup = delivery === "pickup";
  const methods = siteConfig.payments.filter((m) => m !== "Cash on Delivery" || (totals.needsShipping && !pickup));

  useEffect(() => {
    if (payment && !(methods as string[]).includes(payment)) setPayment("");
  }, [payment, methods]);

  const go = (n: number) => {
    moved.current = true;
    setStep(n);
  };
  const set = (key: keyof Address) => (e: { target: { value: string } }) => setAddress((a) => ({ ...a, [key]: e.target.value }));
  const input = (key: keyof Address, label: string, props: Record<string, string | number> = {}) => (
    <Field label={label} name={key} required value={address[key]} onChange={set(key)} error={contact.errors[key]} {...props} />
  );

  const submit = async () => {
    if (!payment) return setPayError("Choose a payment method.");
    setPlacing(true);
    setPayError("");
    try {
      const res = await api<{ next: string; status: string }>("/api/orders", {
        items: cart.map(({ handle, color, size, qty }) => ({ handle, color, size, qty })),
        address, delivery, payment, code,
      });
      // Online payments keep the bag until the payment is approved.
      if (res.status !== "awaiting_payment") removeLines(cart.map((l) => l.id));
      router.push(res.next);
    } catch (e) {
      const { message, field } = e as Error & { field?: string };
      setPlacing(false);
      if (field === "code") setCode("");
      if (field && ADDRESS_KEYS.includes(field)) {
        contact.setErrors({ [field]: message });
        go(0);
      } else setPayError(message);
    }
  };

  if (!hydrated) return <p className="wrap py-20" role="status">Loading checkout…</p>;
  if (!cart.length) return <div className="wrap py-12"><h1 className="display mb-4 text-4xl">Checkout</h1><EmptyBag /></div>;

  const panel = (i: number, summary: ReactNode, body: ReactNode) => (
    <section aria-labelledby={`step-${i}`} className="border border-line bg-white p-5">
      <div className="flex items-center gap-3">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${i < step ? "bg-gold" : i === step ? "bg-ink text-paper" : "bg-line text-stone"}`}>{i < step ? <Check size={16} /> : i + 1}</span>
        <h2 id={`step-${i}`} ref={i === step ? heading : undefined} tabIndex={-1} className="display flex-1 text-lg">{STEPS[i]}</h2>
        {i < step && <button type="button" className="min-h-11 text-sm underline" onClick={() => go(i)} aria-label={`Edit ${STEPS[i]}`}>Edit</button>}
      </div>
      {i < step && <p className="mt-2 pl-11 text-sm text-stone">{summary}</p>}
      {i === step && <div className="mt-4">{body}</div>}
    </section>
  );

  return (
    <div className="wrap py-6 pb-16">
      <h1 className="display text-4xl">Checkout</h1>
      {siteConfig.testMode && (
        <p className="my-3 flex items-center gap-2 border border-gold bg-white p-3 text-sm"><FlaskConical size={16} className="shrink-0" />Test mode: payments are simulated and nothing is charged. Never enter real card or wallet details.</p>
      )}
      {!user && <p className="mb-3 text-sm">Have an account? <Link href="/account" className="underline">Log in</Link> for member prices and faster checkout.</p>}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-3">
          {panel(0, `${address.name}, ${address.street}, ${address.barangay}, ${address.city}, ${address.province} ${address.zip}`, (
            <form noValidate className="grid gap-3 md:grid-cols-2" onSubmit={(e) => contact.check(e) && go(1)}>
              {saved.length > 0 && (
                <div className="flex flex-wrap gap-2 md:col-span-2">
                  {saved.map((a) => <button key={`${a.street}${a.zip}`} type="button" className="chip" onClick={() => setAddress(a)}>Use {a.street}, {a.city}</button>)}
                </div>
              )}
              {input("name", "Full name", { autoComplete: "name", maxLength: 100 })}
              {input("email", "Email", { type: "email", autoComplete: "email" })}
              {input("phone", "Mobile number", { type: "tel", autoComplete: "tel", pattern: "(\\+63|0)9[\\d\\s\\-]{9,12}", hint: "For example 0917 123 4567" })}
              {input("street", "House number and street", { autoComplete: "street-address", maxLength: 150 })}
              {input("province", "Province", { autoComplete: "address-level1", hint: "Use Metro Manila for NCR" })}
              {input("city", "City or municipality", { autoComplete: "address-level2" })}
              {input("barangay", "Barangay")}
              {input("zip", "ZIP code", { inputMode: "numeric", autoComplete: "postal-code", pattern: "\\d{4}", hint: "4 digits. Iloilo City is 5000" })}
              <button className="btn btn-primary md:col-span-2">Continue to delivery</button>
            </form>
          ))}
          {panel(1, totals.needsShipping ? siteConfig.delivery.find((d) => d.id === delivery)?.label : "Digital delivery by email", (
            <>
              {totals.needsShipping ? (
                <fieldset className="space-y-2">
                  <legend className="sr-only">Delivery method</legend>
                  {siteConfig.delivery.map((d) => {
                    const fee = priceCart(cart, { member: Boolean(user), code }, d.id).shipping;
                    return (
                      <label key={d.id} className={`flex cursor-pointer items-center gap-3 border p-4 ${delivery === d.id ? "border-ink" : "border-line"}`}>
                        <input type="radio" name="delivery" className="accent-ink" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                        <span className="flex-1"><span className="block font-medium">{d.label}</span><span className="text-sm text-stone">{d.eta}{d.id === "pickup" ? ` · ${siteConfig.address}` : ""}</span></span>
                        <strong>{fee ? formatPeso(fee) : "Free"}</strong>
                      </label>
                    );
                  })}
                </fieldset>
              ) : <p className="text-sm">Your gift card goes to {address.email}.</p>}
              <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => go(2)}>Continue to payment</button>
            </>
          ))}
          {panel(2, payment, (
            <>
              <fieldset className="space-y-2">
                <legend className="sr-only">Payment method</legend>
                {methods.map((m) => (
                  <label key={m} className={`block cursor-pointer border p-4 ${payment === m ? "border-ink" : "border-line"}`}>
                    <span className="flex items-center gap-3 font-medium"><input type="radio" name="payment" className="accent-ink" checked={payment === m} onChange={() => { setPayment(m); setPayError(""); }} />{m}</span>
                    {payment === m && <span className="mt-1 block pl-7 text-sm text-stone">{payNotes[m]}</span>}
                  </label>
                ))}
              </fieldset>
              <p role="alert" className="mt-2 text-sm text-sale">{payError}</p>
              <button type="button" className="btn btn-accent mt-2 w-full" disabled={placing} onClick={submit}>
                {placing ? "Placing your order…" : (siteConfig.onlinePayments as readonly string[]).includes(payment) ? `Continue to ${payment} · ${formatPeso(totals.total)}` : `Place order · ${formatPeso(totals.total)}`}
              </button>
              <p className="mt-2 text-xs text-stone">By placing your order you agree to our <Link href="/terms" className="underline">Terms of Service</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
            </>
          ))}
        </div>

        <aside aria-label="Order summary" className="space-y-4 self-start border border-line bg-white p-5 lg:sticky lg:top-24">
          <h2 className="display text-xl">Your order</h2>
          <ul className="space-y-3">
            {cart.map((l) => (
              <li key={l.id} className="flex items-center gap-3 text-sm">
                <ProductPhoto image={l.image} label="" className="h-14 w-16 shrink-0 bg-paper" />
                <span className="min-w-0 flex-1"><span className="line-clamp-1 font-medium">{l.name}</span><span className="text-xs text-stone">{l.color} · {l.size} · Qty {l.qty}</span></span>
                <span>{formatPeso(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <PromoCode />
          <Summary totals={totals} showShipping />
        </aside>
      </div>
    </div>
  );
}
