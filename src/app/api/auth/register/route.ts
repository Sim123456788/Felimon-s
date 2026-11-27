import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/siteConfig";
import { newId, publicUser, startSession } from "@/server/auth";
import { updateDb, type DbUser } from "@/server/db";
import { field, HttpError, readBody, route } from "@/server/http";
import { sendEmail } from "@/server/mail";
import { hashPassword } from "@/server/password";

export const POST = route(async (req: Request) => {
  const body = await readBody(req);
  const name = field(body, "name", "Full name", { max: 100 });
  const email = field(body, "email", "Email", { email: true }).toLowerCase();
  const password = field(body, "password", "Password", { min: 8, max: 200 });
  const passwordHash = await hashPassword(password);
  const user = await updateDb((db) => {
    if (db.users.some((u) => u.email === email)) throw new HttpError(409, "An account with this email already exists. Try logging in.", "email");
    const u: DbUser = { id: newId(), name, email, passwordHash, points: 0, addresses: [], createdAt: new Date().toISOString() };
    db.users.push(u);
    return u;
  });
  await startSession(user.id, req);
  const preview = await sendEmail({
    to: email,
    subject: "Welcome to Felimon’s Rewards",
    heading: `Welcome, ${name.split(" ")[0]}!`,
    paragraphs: [
      `Your account is ready. Members get ${siteConfig.memberDiscount * 100}% off select full-priced items and earn 1 point for every ₱100 spent.`,
      `First online order? Use code ${siteConfig.welcomeCode} at checkout for ${siteConfig.welcomeDiscount * 100}% off.`,
    ],
    button: ["Start shopping", "/collections/all"],
  });
  return NextResponse.json({ user: publicUser(user), preview }, { status: 201 });
});
