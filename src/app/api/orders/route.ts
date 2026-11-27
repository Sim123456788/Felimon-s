import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/siteConfig";
import { currentUser } from "@/server/auth";
import { publicOrder, readDb, updateDb } from "@/server/db";
import { field, HttpError, readBody, route } from "@/server/http";
import { awardPoints, buildLines, createOrder, orderLinks, readAddress, sendOrderEmail } from "@/server/orders";

/** Orders for the signed-in customer. */
export const GET = route(async () => {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Please log in.");
  const orders = (await readDb()).orders
    .filter((o) => o.userId === user.id)
    .map((o) => ({ ...publicOrder(o), payUrl: o.status === "awaiting_payment" ? orderLinks(o).pay : undefined }));
  return NextResponse.json({ orders }, { headers: { "cache-control": "no-store" } });
});

export const POST = route(async (req: Request) => {
  const body = await readBody(req);
  const user = await currentUser();
  const lines = await buildLines(body.items);
  const address = readAddress(body);
  const delivery = field(body, "delivery", "Delivery method", { max: 20, optional: true }) || "standard";
  const payment = field(body, "payment", "Payment method", { max: 40 });
  const code = field(body, "code", "Promo code", { max: 40, optional: true }).toUpperCase();

  const order = await updateDb((db) => {
    const o = createOrder(db, { lines, address, delivery, payment, code, userId: user?.id, member: Boolean(user) });
    if (o.status !== "awaiting_payment") awardPoints(db, o);
    const u = user && db.users.find((x) => x.id === user.id);
    if (u) u.addresses = [address, ...u.addresses.filter((a) => a.street !== address.street || a.zip !== address.zip)].slice(0, 5);
    return o;
  });
  // Online payments get their email once the test payment is approved.
  const preview = order.status === "awaiting_payment" ? undefined : await sendOrderEmail(order);
  const links = orderLinks(order);
  return NextResponse.json(
    { number: order.number, status: order.status, next: order.status === "awaiting_payment" ? links.pay : links.confirmation, preview, testMode: siteConfig.testMode },
    { status: 201 },
  );
});
