/**
 * Temporary email: messages are saved to the local database and shown in the test inbox at /mailbox.
 * To send real email, replace the body of sendEmail with a call to your provider (Resend, SendGrid, SMTP).
 */
import { randomUUID } from "node:crypto";
import { formatPeso } from "@/lib/format";
import { siteConfig } from "@/lib/siteConfig";
import type { Order } from "@/lib/types";
import { updateDb } from "./db";

export const mailboxEnabled = () => process.env.NODE_ENV !== "production" || process.env.TEST_MAILBOX === "1";

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);
const link = (path: string) => `${siteConfig.url}${path}`;

interface Message { to: string; subject: string; heading: string; paragraphs: string[]; table?: string; button?: [string, string]; ref?: string }

/** Every value passed in is plain text; it is escaped here. `table` is trusted HTML built by this file. */
export async function sendEmail({ to, subject, heading, paragraphs, table = "", button, ref }: Message) {
  const html = `<!doctype html><html><body style="margin:0;background:#f6f3ec;font-family:Arial,Helvetica,sans-serif;color:#0b0b0c">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#0b0b0c;padding:20px 28px;border-bottom:3px solid #c9a24b;color:#f6f3ec;font-size:22px;font-weight:900;letter-spacing:1px">FELIMON’S</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:24px;text-transform:uppercase">${esc(heading)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 12px;line-height:1.6;color:#3b3934">${esc(p)}</p>`).join("")}
${table}
${button ? `<p style="margin:24px 0 0"><a href="${esc(link(button[1]))}" target="_blank" style="display:inline-block;background:#0b0b0c;color:#f6f3ec;padding:14px 22px;text-decoration:none;font-weight:bold;text-transform:uppercase;font-size:13px;letter-spacing:1px">${esc(button[0])}</a></p>` : ""}
</td></tr>
<tr><td style="padding:20px 28px;background:#f6f3ec;font-size:12px;color:#6b6760;line-height:1.6">${esc(siteConfig.name)} · ${esc(siteConfig.address)}<br>${esc(siteConfig.email)} · ${esc(siteConfig.phone)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [heading, "", ...paragraphs, button ? `\n${button[0]}: ${link(button[1])}` : ""].join("\n");
  const id = randomUUID();
  await updateDb((db) => {
    db.emails.unshift({ id, to, subject, html, text, sentAt: new Date().toISOString(), ref });
    db.emails = db.emails.slice(0, 300);
  });
  console.log(`[test email] to=${to} subject="${subject}"`);
  return mailboxEnabled() ? `/mailbox/${id}` : undefined;
}

export function orderTable(order: Order) {
  const row = (left: string, right: string, bold = false) =>
    `<tr><td style="padding:6px 0;border-bottom:1px solid #e4dfd3;${bold ? "font-weight:bold" : ""}">${left}</td><td align="right" style="padding:6px 0;border-bottom:1px solid #e4dfd3;${bold ? "font-weight:bold" : ""}">${right}</td></tr>`;
  const a = order.address;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;font-size:14px">
${order.lines.map((l) => row(`${l.qty} × ${esc(l.vendor)} ${esc(l.name)}<br><span style="color:#6b6760;font-size:12px">${esc(l.color)} · ${esc(l.size)}</span>`, formatPeso(l.price * l.qty))).join("")}
${row("Subtotal", formatPeso(order.subtotal))}
${order.discountLines.map(([label, amount]) => row(esc(label), `−${formatPeso(amount)}`)).join("")}
${row("Delivery", order.shipping ? formatPeso(order.shipping) : "Free")}
${row("Total", formatPeso(order.total), true)}
</table>
<p style="margin:0 0 4px;font-size:13px;color:#6b6760"><strong>${order.delivery === "pickup" ? "Pickup" : "Deliver to"}:</strong> ${esc(a.name)}, ${esc(a.street)}, ${esc(a.barangay)}, ${esc(a.city)}, ${esc(a.province)} ${esc(a.zip)} · ${esc(a.phone)}</p>
<p style="margin:0;font-size:13px;color:#6b6760"><strong>Payment:</strong> ${esc(order.payment)}${order.paymentRef ? ` (ref ${esc(order.paymentRef)})` : ""}</p>`;
}
