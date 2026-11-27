import { NextResponse } from "next/server";
import { currentUser } from "@/server/auth";
import { updateDb } from "@/server/db";
import { HttpError, readBody, route } from "@/server/http";

export const DELETE = route(async (req: Request) => {
  const body = await readBody(req);
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Please log in.");
  const index = Number(body.index);
  const addresses = await updateDb((db) => {
    const u = db.users.find((x) => x.id === user.id)!;
    if (Number.isInteger(index)) u.addresses = u.addresses.filter((_, i) => i !== index);
    return u.addresses;
  });
  return NextResponse.json({ addresses });
});
