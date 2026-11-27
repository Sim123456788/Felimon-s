import { NextResponse } from "next/server";
import { publicUser, startSession } from "@/server/auth";
import { readDb } from "@/server/db";
import { field, HttpError, readBody, route } from "@/server/http";
import { DUMMY_HASH, verifyPassword } from "@/server/password";

export const POST = route(async (req: Request) => {
  const body = await readBody(req);
  const email = field(body, "email", "Email", { email: true }).toLowerCase();
  const password = field(body, "password", "Password", { max: 200 });
  const user = (await readDb()).users.find((u) => u.email === email);
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, "Email or password is incorrect.");
  await startSession(user.id, req);
  return NextResponse.json({ user: publicUser(user) });
});
