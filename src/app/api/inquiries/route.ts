import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/siteConfig";
import { newId } from "@/server/auth";
import { updateDb } from "@/server/db";
import { field, HttpError, readBody, route } from "@/server/http";
import { sendEmail } from "@/server/mail";

export const POST = route(async (req: Request) => {
  const body = await readBody(req);
  const type = body.type === "team" ? "team" : "contact";
  const fields: Record<string, string> = {
    name: field(body, "name", "Your name", { max: 100 }),
    email: field(body, "email", "Email", { email: true }).toLowerCase(),
    message: field(body, "message", "Message", { min: 10, max: 3000 }),
  };
  if (type === "team") {
    fields.team = field(body, "team", "Team name", { max: 100 });
    fields.sport = field(body, "sport", "Sport", { max: 40 });
    fields.quantity = field(body, "quantity", "Quantity", { max: 5, pattern: /^\d+$/ });
    if (Number(fields.quantity) < 6) throw new HttpError(400, "Team orders start at 6 pairs or pieces.", "quantity");
  } else {
    fields.subject = field(body, "subject", "Subject", { max: 150 });
  }
  const id = newId();
  await updateDb((db) => void db.inquiries.unshift({ id, type, fields, createdAt: new Date().toISOString() }));
  const label = type === "team" ? "team sales inquiry" : "message";
  await sendEmail({
    to: siteConfig.email,
    subject: type === "team" ? `Team sales: ${fields.team} (${fields.quantity})` : `Contact: ${fields.subject}`,
    heading: `New ${label}`,
    paragraphs: Object.entries(fields).map(([k, v]) => `${k}: ${v}`),
    ref: id,
  });
  const preview = await sendEmail({
    to: fields.email,
    subject: `We got your ${label}`,
    heading: `Salamat, ${fields.name.split(" ")[0]}!`,
    paragraphs: [`Thanks for your ${label}. Our team in ${siteConfig.city} will reply within 1 to 2 business days.`, `Your message: “${fields.message}”`],
    ref: id,
  });
  return NextResponse.json({ ok: true, preview }, { status: 201 });
});
