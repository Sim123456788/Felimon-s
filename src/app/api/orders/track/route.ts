import { NextResponse } from "next/server";
import { readDb } from "@/server/db";
import { field, HttpError, readBody, route } from "@/server/http";
import { trackingStage } from "@/server/orders";

export const POST = route(async (req: Request) => {
  const body = await readBody(req);
  const number = field(body, "order", "Order number", { max: 20 }).toUpperCase();
  const email = field(body, "email", "Email", { email: true }).toLowerCase();
  const order = (await readDb()).orders.find((o) => o.number === number && o.address.email === email);
  if (!order) throw new HttpError(404, "No order matches that number and email. Check both and try again.");
  return NextResponse.json({
    number: order.number, placedAt: order.placedAt, status: order.status, payment: order.payment,
    total: order.total, delivery: order.delivery, stage: trackingStage(order),
  });
});
