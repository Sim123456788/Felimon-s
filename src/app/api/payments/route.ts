import { randomBytes, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { updateDb } from "@/server/db";
import { field, HttpError, readBody, route } from "@/server/http";
import { awardPoints, orderLinks, sendOrderEmail } from "@/server/orders";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Test payment gateway: approves, declines or cancels an order that is waiting for online payment. */
export const POST = route(async (req: Request) => {
  const body = await readBody(req);
  const number = field(body, "order", "Order number", { max: 20 });
  const token = field(body, "token", "Token", { max: 60 });
  const action = field(body, "action", "Action", { max: 10 });
  if (action === "decline") throw new HttpError(402, "Payment declined (test). Nothing was charged. Try again or choose another method.");
  const order = await updateDb((db) => {
    const o = db.orders.find((x) => x.number === number);
    if (!o || !same(o.token, token)) throw new HttpError(404, "Order not found.");
    if (o.status !== "awaiting_payment") throw new HttpError(409, "This order isn’t waiting for payment.");
    if (action === "approve") {
      o.status = "paid";
      o.paidAt = new Date().toISOString();
      o.paymentRef = `TEST-${randomBytes(4).toString("hex").toUpperCase()}`;
      awardPoints(db, o);
    } else if (action === "cancel") {
      o.status = "cancelled";
    } else throw new HttpError(400, "Unknown action.");
    return o;
  });
  if (order.status === "cancelled") return NextResponse.json({ next: "/checkout" });
  const preview = await sendOrderEmail(order);
  return NextResponse.json({ next: orderLinks(order).confirmation, lineIds: order.lines.map((l) => l.id), preview });
});
