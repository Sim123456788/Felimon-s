import { randomBytes, randomInt } from "node:crypto";
import { getProduct } from "@/lib/data";
import { formatPeso } from "@/lib/format";
import { priceCart } from "@/lib/pricing";
import { toCartLine } from "@/lib/product";
import { siteConfig } from "@/lib/siteConfig";
import type { Address, CartLine, OrderStatus } from "@/lib/types";
import type { Db, DbOrder } from "./db";
import { field, HttpError } from "./http";
import { orderTable, sendEmail } from "./mail";

/** Rebuilds bag lines from the catalog, so prices and stock limits always come from the server. */
export async function buildLines(items: unknown): Promise<CartLine[]> {
  if (!Array.isArray(items) || !items.length) throw new HttpError(400, "Your bag is empty.");
  if (items.length > 30) throw new HttpError(400, "Too many items in one order.");
  const lines = new Map<string, CartLine>();
  for (const raw of items) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const product = await getProduct(String(item.handle ?? ""));
    const variant = product?.variants.find((v) => v.color === item.color);
    const qty = Number(item.qty);
    if (!product || !variant || !Number.isInteger(qty) || qty < 1) throw new HttpError(400, "An item in your bag is no longer available. Please review your bag.");
    const id = `${product.handle}|${variant.color}|${String(item.size)}`;
    const line = toCartLine(product, variant, String(item.size ?? ""), (lines.get(id)?.qty ?? 0) + qty);
    if (!line) throw new HttpError(409, `${product.name} (${String(item.size)}) just sold out. Please update your bag.`);
    if ((lines.get(id)?.qty ?? 0) + qty > line.max) throw new HttpError(409, `Only ${line.max} of ${product.name} (${line.size}) can be ordered.`);
    lines.set(id, line);
  }
  return [...lines.values()];
}

export function readAddress(body: Record<string, unknown>): Address {
  const a = (body.address ?? {}) as Record<string, unknown>;
  return {
    name: field(a, "name", "Full name", { max: 100 }),
    email: field(a, "email", "Email", { max: 200, email: true }).toLowerCase(),
    phone: field(a, "phone", "Mobile number", { max: 20, pattern: /^(\+63|0)9[\d\s-]{9,12}$/, hint: "Enter a Philippine mobile number, like 0917 123 4567." }),
    street: field(a, "street", "House number and street", { max: 150 }),
    barangay: field(a, "barangay", "Barangay", { max: 100 }),
    city: field(a, "city", "City or municipality", { max: 100 }),
    province: field(a, "province", "Province", { max: 100 }),
    zip: field(a, "zip", "ZIP code", { max: 4, pattern: /^\d{4}$/, hint: "ZIP codes have 4 digits." }),
  };
}

function orderNumber(db: Db) {
  for (;;) {
    const n = `FLM-${randomInt(100000, 1000000)}`;
    if (!db.orders.some((o) => o.number === n)) return n;
  }
}

export interface OrderInput { lines: CartLine[]; address: Address; delivery: string; payment: string; code: string; userId?: string; member: boolean }

/** Validates options and creates the order inside a database update. */
export function createOrder(db: Db, input: OrderInput): DbOrder {
  const { lines, address, payment, code, userId, member } = input;
  const totals0 = priceCart(lines, { member, code: "" });
  const delivery = totals0.needsShipping ? input.delivery : "digital";
  if (totals0.needsShipping && !siteConfig.delivery.some((d) => d.id === delivery)) throw new HttpError(400, "Choose a delivery method.", "delivery");
  if (!(siteConfig.payments as readonly string[]).includes(payment)) throw new HttpError(400, "Choose a payment method.", "payment");
  if (payment === "Cash on Delivery" && (!totals0.needsShipping || delivery === "pickup")) throw new HttpError(400, "Cash on delivery isn’t available for this order.", "payment");
  if (code) {
    if (code !== siteConfig.welcomeCode) throw new HttpError(400, "That promo code isn’t valid.", "code");
    const before = db.orders.some((o) => o.status !== "cancelled" && (o.address.email === address.email || (userId && o.userId === userId)));
    if (before) throw new HttpError(400, `${siteConfig.welcomeCode} is for first orders only.`, "code");
  }
  const totals = priceCart(lines, { member, code }, delivery);
  const status: OrderStatus = (siteConfig.onlinePayments as readonly string[]).includes(payment)
    ? "awaiting_payment"
    : payment === "Cash on Delivery" ? "cod" : "awaiting_transfer";
  const order: DbOrder = {
    number: orderNumber(db),
    token: randomBytes(18).toString("base64url"),
    userId,
    placedAt: new Date().toISOString(),
    status, lines, address, delivery, payment,
    subtotal: totals.subtotal,
    discountLines: totals.discountLines,
    discount: totals.discount,
    shipping: totals.shipping,
    total: totals.total,
  };
  db.orders.unshift(order);
  return order;
}

export const orderLinks = (o: DbOrder) => ({
  pay: `/pay/${o.number}?t=${o.token}`,
  confirmation: `/checkout/confirmation?order=${o.number}&t=${o.token}`,
});

/** Points are earned once an order is paid, or placed with cash on delivery or bank transfer. */
export function awardPoints(db: Db, order: DbOrder) {
  const user = order.userId && db.users.find((u) => u.id === order.userId);
  if (user) user.points += Math.floor(order.total / 100);
}

export function sendOrderEmail(order: DbOrder) {
  const first = order.address.name.split(" ")[0];
  const paragraphs =
    order.status === "paid"
      ? [`Salamat po, ${first}! We received your payment and your order ${order.number} is confirmed.`, "We’ll email you again when it ships."]
      : order.status === "cod"
        ? [`Salamat po, ${first}! Your order ${order.number} is confirmed.`, `Please prepare ${formatPeso(order.total)} for the courier when your parcel arrives.`]
        : [
            `Salamat po, ${first}! We’ve reserved your items under order ${order.number}.`,
            `To complete your order, transfer ${formatPeso(order.total)} to ${siteConfig.testBank.bank}, account name ${siteConfig.testBank.name}, account number ${siteConfig.testBank.number}, with ${order.number} as the reference. This is a test account: do not send real money.`,
          ];
  return sendEmail({
    to: order.address.email,
    subject: order.status === "paid" ? `Payment received: order ${order.number}` : `Order ${order.number} confirmed`,
    heading: order.status === "awaiting_transfer" ? "Order received" : "Order confirmed",
    paragraphs,
    table: orderTable(order),
    button: ["Track your order", `/track-order?order=${order.number}`],
    ref: order.number,
  });
}

/** Days since the order was confirmed decide the step shown on the tracking timeline. */
export function trackingStage(order: DbOrder, now = Date.now()) {
  if (order.status === "cancelled") return -1;
  if (order.status === "awaiting_payment" || order.status === "awaiting_transfer") return 0;
  const from = new Date(order.paidAt ?? order.placedAt).getTime();
  return Math.min(4, Math.floor((now - from) / 86400000));
}
