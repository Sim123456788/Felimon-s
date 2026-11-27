import { NextResponse } from "next/server";
import { endSession } from "@/server/auth";
import { readBody, route } from "@/server/http";

export const POST = route(async (req: Request) => {
  await readBody(req);
  await endSession();
  return NextResponse.json({ ok: true });
});
