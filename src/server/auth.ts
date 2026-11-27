import { createHash, randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { User } from "@/lib/types";
import { readDb, updateDb, type DbUser } from "./db";

const COOKIE = "felimons_session";
const DAYS = 30;
const sha256 = (token: string) => createHash("sha256").update(token).digest("hex");

export const newId = () => randomUUID();
/** A stable 12-digit card number derived from the account id. */
export const memberNumber = (userId: string) =>
  (BigInt(`0x${sha256(userId).slice(0, 15)}`) % 1_000_000_000_000n).toString().padStart(12, "0");

export const publicUser = (u: DbUser): User => ({ name: u.name, email: u.email, points: u.points, memberNo: memberNumber(u.id), since: u.createdAt });

/** Only a hash of the session token is stored, so a copied database file can't be used to sign in. */
export async function startSession(userId: string, req: Request) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 86400000);
  await updateDb((db) => {
    const now = new Date();
    db.sessions = db.sessions.filter((s) => new Date(s.expires) > now);
    db.sessions.push({ tokenHash: sha256(token), userId, expires: expires.toISOString() });
  });
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", expires });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await updateDb((db) => void (db.sessions = db.sessions.filter((s) => s.tokenHash !== sha256(token))));
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<DbUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await readDb();
  const hash = sha256(token);
  const session = db.sessions.find((s) => s.tokenHash === hash && new Date(s.expires) > new Date());
  return session ? (db.users.find((u) => u.id === session.userId) ?? null) : null;
}
