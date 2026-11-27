import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PaymentSandbox } from "@/components/PaymentSandbox";
import { readDb } from "@/server/db";
import { orderLinks } from "@/server/orders";

export const metadata: Metadata = { title: "Test Payment", robots: { index: false } };

type Props = { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string }> };

export default async function PayPage({ params, searchParams }: Props) {
  const { number } = await params;
  const { t } = await searchParams;
  const order = (await readDb()).orders.find((o) => o.number === number && o.token === t);
  if (!order) notFound();
  if (order.status === "paid") redirect(orderLinks(order).confirmation);
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <PaymentSandbox
        order={order.number}
        token={order.token}
        method={order.payment}
        total={order.total}
        email={order.address.email}
        cancelled={order.status === "cancelled"}
      />
    </div>
  );
}
