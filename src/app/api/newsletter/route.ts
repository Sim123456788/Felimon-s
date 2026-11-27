import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/siteConfig";
import { updateDb } from "@/server/db";
import { field, readBody, route } from "@/server/http";
import { sendEmail } from "@/server/mail";

export const POST = route(async (req: Request) => {
  const email = field(await readBody(req), "email", "Email", { email: true }).toLowerCase();
  const isNew = await updateDb((db) => {
    if (db.subscribers.some((s) => s.email === email)) return false;
    db.subscribers.push({ email, createdAt: new Date().toISOString() });
    return true;
  });
  // Re-subscribing sends nothing, so the form can't be used to flood someone's inbox.
  const preview = isNew
    ? await sendEmail({
        to: email,
        subject: `Here’s ${siteConfig.welcomeDiscount * 100}% off your first order`,
        heading: "You’re on the list",
        paragraphs: [
          "Thanks for joining. Expect restock alerts, new arrivals and member offers.",
          `Use code ${siteConfig.welcomeCode} at checkout for ${siteConfig.welcomeDiscount * 100}% off your first online order (full-priced items).`,
        ],
        button: ["Shop the collection", "/collections/all"],
      })
    : undefined;
  return NextResponse.json({ ok: true, preview });
});
