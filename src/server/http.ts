import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(public status: number, message: string, public field?: string) {
    super(message);
  }
}

/** Wraps a route handler so thrown HttpErrors become JSON responses and anything else a generic 500. */
export function route<C>(handler: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await handler(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) return NextResponse.json({ error: e.message, field: e.field }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

/** Reads a JSON body. Cross-site posts are refused, which (with SameSite cookies) blocks CSRF. */
export async function readBody(req: Request): Promise<Record<string, unknown>> {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) throw new HttpError(403, "Request blocked.");
  if (!req.headers.get("content-type")?.includes("application/json")) throw new HttpError(415, "Send JSON.");
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Invalid request.");
  return body as Record<string, unknown>;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Rule { max?: number; min?: number; optional?: boolean; email?: boolean; pattern?: RegExp; hint?: string }

/** Reads one trimmed string field, throwing a message the form can show next to the input. */
export function field(body: Record<string, unknown>, key: string, label: string, rule: Rule = {}): string {
  const raw = body[key];
  const value = typeof raw === "string" ? raw.trim() : typeof raw === "number" ? String(raw) : "";
  const { max = 200, min = 0, optional, email, pattern, hint } = rule;
  if (!value) {
    if (optional) return "";
    throw new HttpError(400, `Enter your ${label.toLowerCase()}.`, key);
  }
  if (value.length > max) throw new HttpError(400, `${label} is too long.`, key);
  if (value.length < min) throw new HttpError(400, `${label} needs at least ${min} characters.`, key);
  if (email && !EMAIL_RE.test(value)) throw new HttpError(400, "Enter a valid email, like name@example.com.", key);
  if (pattern && !pattern.test(value)) throw new HttpError(400, hint ?? `Check the format of your ${label.toLowerCase()}.`, key);
  return value;
}
