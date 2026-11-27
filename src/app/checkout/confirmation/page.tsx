import { Check, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OrderItems } from "@/components/OrderViews";
import { formatPeso } from "@/lib/format";
import { siteConfig } from "@/lib/siteConfig";
import { publicOrder, readDb } from "@/server/db";
import { mailboxEnabled } from "@/server/mail";

export const metadata: Metadata = { title: "Order Confirmation", description: "Your Felimon’s order confirmation.", robots: { index: false } };

type Props = { searchParams: Promise<{ order?: string; t?: string }> };

export default async function ConfirmationPage({ searchParams }: Props) {
  const { order: number, t } = await searchParams;
  const db = await readDb();
  const found = db.orders.find((o) => o.number === number && o.token === t);
  if (!found || found.status === "awaiting_payment" || found.status === "cancelled")
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="display text-3xl">Order not found</h1>
        <p className="mt-2 text-stone">This link is invalid, or the order wasn’t completed.</p>
        <Link href="/collections/all" className="btn btn-primary mt-6">Continue shopping</Link>
      </div>
    );
  const order = publicOrder(found);
  const email = mailboxEnabled() ? db.emails.find((e) => e.ref === order.number) : undefined;
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold"><Check size={32} /></span>
      <h1 className="display mt-4 text-4xl">Salamat po!</h1>
      <p className="mt-2">Thanks, {order.address.name.split(" ")[0]}. Your order <strong>{order.number}</strong> is {order.status === "awaiting_transfer" ? "reserved" : "confirmed"}.</p>
      <p className="mt-1 text-sm text-stone">{siteConfig.testMode ? "Test mode: no payment is collected and no email is sent. Keep your order number." : `We sent the details to ${order.address.email}.`}</p>
      {order.status === "awaiting_transfer" && (
        <div className="mt-6 border-2 border-ink bg-white p-5 text-left text-sm">
          <p className="font-semibold">Complete your bank transfer</p>
          <p className="mt-1">Send {formatPeso(order.total)} to {siteConfig.testBank.bank}, account name {siteConfig.testBank.name}, account number {siteConfig.testBank.number}. Use <strong>{order.number}</strong> as the reference.</p>
          <p className="mt-2 text-xs text-sale">Test mode: this is not a real bank account. Do not send money.</p>
        </div>
      )}
      {order.status === "cod" && <p className="mt-4 text-sm">Please prepare <strong>{formatPeso(order.total)}</strong> for the courier.</p>}
      <div className="my-6 border border-line bg-white p-5 text-left"><OrderItems order={order} /></div>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href={`/track-order?order=${order.number}`} className="btn btn-primary">Track this order</Link>
        <Link href="/collections/all" className="btn btn-secondary">Continue shopping</Link>
      </div>
      {email && (
        <Link href={`/mailbox/${email.id}`} className="gold-rule mt-6 inline-flex items-center gap-2 py-2 text-sm font-semibold"><Mail size={16} />View the confirmation email in the test inbox</Link>
      )}
    </div>
  );
}
