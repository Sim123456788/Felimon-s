import { describe, expect, it } from "vitest";
import { code39 } from "@/lib/barcode";
import { memberNumber } from "@/server/auth";
import { getProducts } from "@/lib/data";
import type { Address } from "@/lib/types";
import type { Db } from "@/server/db";
import { esc } from "@/server/mail";
import { buildLines, createOrder, trackingStage } from "@/server/orders";
import { hashPassword, verifyPassword } from "@/server/password";

const products = await getProducts();
const inStock = products.find((p) => p.department === "footwear" && p.variants[0].sizes.some((s) => s.stock > 1))!;
const v = inStock.variants[0];
const size = v.sizes.find((s) => s.stock > 1)!;
const item = { handle: inStock.handle, color: v.color, size: size.size, qty: 1 };
const address: Address = { name: "Juan Dela Cruz", email: "juan@example.com", phone: "0917 123 4567", street: "1 Test St", barangay: "Test", city: "Iloilo City", province: "Iloilo", zip: "5000" };
const db = (): Db => ({ users: [], sessions: [], orders: [], emails: [], subscribers: [], inquiries: [] });

describe("passwords", () => {
  it("verifies the right password only", async () => {
    const hash = await hashPassword("correct horse");
    expect(hash).not.toContain("correct horse");
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
});

describe("orders", () => {
  it("takes prices from the catalog, not the browser", async () => {
    const [line] = await buildLines([{ ...item, price: 1 }]);
    expect(line.price).toBe(size.price ?? v.price);
  });
  it("rejects unknown items and quantities above stock", async () => {
    await expect(buildLines([{ ...item, handle: "nope" }])).rejects.toThrow();
    await expect(buildLines([{ ...item, qty: 99 }])).rejects.toThrow(/Only/);
    await expect(buildLines([])).rejects.toThrow(/empty/);
  });
  it("sets status from the payment method", async () => {
    const lines = await buildLines([item]);
    const d = db();
    const base = { lines, address, delivery: "standard", code: "", member: false };
    expect(createOrder(d, { ...base, payment: "GCash" }).status).toBe("awaiting_payment");
    expect(createOrder(d, { ...base, payment: "Cash on Delivery" }).status).toBe("cod");
    expect(createOrder(d, { ...base, payment: "Bank Transfer" }).status).toBe("awaiting_transfer");
    expect(new Set(d.orders.map((o) => o.number)).size).toBe(3);
  });
  it("blocks cash on delivery for pickup and unknown payment methods", async () => {
    const lines = await buildLines([item]);
    const base = { lines, address, code: "", member: false };
    expect(() => createOrder(db(), { ...base, delivery: "pickup", payment: "Cash on Delivery" })).toThrow();
    expect(() => createOrder(db(), { ...base, delivery: "standard", payment: "Bitcoin" })).toThrow();
  });
  it("allows the welcome code on a first order only", async () => {
    const lines = await buildLines([item]);
    const d = db();
    const base = { lines, address, delivery: "standard", payment: "Cash on Delivery", member: false };
    expect(() => createOrder(d, { ...base, code: "FAKE" })).toThrow(/valid/);
    createOrder(d, { ...base, code: "WELCOME10" });
    expect(() => createOrder(d, { ...base, code: "WELCOME10" })).toThrow(/first orders/);
  });
  it("moves tracking forward a day at a time once confirmed", async () => {
    const order = createOrder(db(), { lines: await buildLines([item]), address, delivery: "standard", payment: "Cash on Delivery", code: "", member: false });
    const placed = new Date(order.placedAt).getTime();
    expect(trackingStage(order, placed)).toBe(0);
    expect(trackingStage(order, placed + 2.5 * 86400000)).toBe(2);
    expect(trackingStage({ ...order, status: "awaiting_payment" }, placed + 9e9)).toBe(0);
  });
});

it("escapes HTML in emails", () => expect(esc(`<script>"&'`)).toBe("&lt;script&gt;&quot;&amp;&#39;"));

describe("rewards card", () => {
  it("gives each account a stable 12-digit number", () => {
    expect(memberNumber("user-a")).toMatch(/^\d{12}$/);
    expect(memberNumber("user-a")).toBe(memberNumber("user-a"));
    expect(memberNumber("user-a")).not.toBe(memberNumber("user-b"));
  });
  it("encodes a Code 39 barcode with start and stop characters", () => {
    const { bars, width } = code39("12");
    expect(bars).toHaveLength(4 * 5); // 4 characters, 5 black bars each
    expect(width).toBe(4 * 15 + 3);
    expect(() => code39("A")).toThrow();
  });
});
