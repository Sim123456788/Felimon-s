import { NextResponse } from "next/server";
import { currentUser, publicUser } from "@/server/auth";
import { route } from "@/server/http";

export const GET = route(async () => {
  const user = await currentUser();
  return NextResponse.json({ user: user ? publicUser(user) : null, addresses: user?.addresses ?? [] }, { headers: { "cache-control": "no-store" } });
});
