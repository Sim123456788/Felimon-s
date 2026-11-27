/**
 * Temporary JSON database (frontend/.data/db.json locally, a private Blob file when hosted).
 * Good enough for testing a store. Replace with a real database before taking real orders.
 */
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Address, Order } from "@/lib/types";

export interface DbUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  points: number;
  addresses: Address[];
  createdAt: string;
}

export interface DbSession { tokenHash: string; userId: string; expires: string }

export interface DbOrder extends Order {
  token: string;
  userId?: string;
}

export interface DbEmail {
  id: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  sentAt: string;
  ref?: string;
}

export interface DbInquiry { id: string; type: string; fields: Record<string, string>; createdAt: string }

export interface Db {
  users: DbUser[];
  sessions: DbSession[];
  orders: DbOrder[];
  emails: DbEmail[];
  subscribers: { email: string; createdAt: string }[];
  inquiries: DbInquiry[];
}

// Where the data lives: a private Vercel Blob file when a Blob store is connected (the hosted site),
// otherwise a local JSON file. Every server instance reads and writes the same copy either way.
const BLOB = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) && !process.env.DATA_DIR;
const BLOB_PATH = "data/db.json";
// Without a Blob store, Vercel only allows temporary files, which are not shared between instances.
const DIR = process.env.DATA_DIR ?? (process.env.VERCEL ? join("/tmp", "felimons-data") : join(process.cwd(), ".data"));
const FILE = join(DIR, "db.json");
const empty = (): Db => ({ users: [], sessions: [], orders: [], emails: [], subscribers: [], inquiries: [] });
const parse = (text: string): Db => ({ ...empty(), ...JSON.parse(text) });

/** The database and, for Blob storage, the version tag used to detect concurrent writes. */
async function load(): Promise<{ db: Db; etag?: string }> {
  if (BLOB) {
    const found = await get(BLOB_PATH, { access: "private", useCache: false });
    if (!found || found.statusCode !== 200) return { db: empty() };
    // Downloads report a weak tag (W/"…"), but conditional writes only accept the plain form.
    return { db: parse(await new Response(found.stream).text()), etag: found.blob.etag.replace(/^W\//, "") };
  }
  try {
    return { db: parse(await readFile(FILE, "utf8")) };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { db: empty() };
    throw e;
  }
}

async function save(db: Db, etag?: string) {
  const text = JSON.stringify(db, null, 1);
  if (BLOB) {
    // With a tag the write only succeeds if nobody else wrote since we read; without one the file must not exist yet.
    await put(BLOB_PATH, text, { access: "private", contentType: "application/json", ...(etag ? { ifMatch: etag, allowOverwrite: true } : {}) });
    return;
  }
  await mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${randomUUID()}.tmp`;
  await writeFile(tmp, text);
  await rename(tmp, FILE);
}

export const readDb = async () => (await load()).db;

// One write at a time per server instance; writes from other instances are caught by the version tag and retried.
const lock = globalThis as { __felimonsDb?: Promise<unknown> };
const ATTEMPTS = 12;

/** `change` may run more than once if another instance writes first, so it must only modify `db`. */
export function updateDb<T>(change: (db: Db) => T | Promise<T>): Promise<T> {
  const run = (lock.__felimonsDb ?? Promise.resolve()).then(async () => {
    for (let attempt = 1; ; attempt++) {
      const { db, etag } = await load();
      const result = await change(db);
      try {
        await save(db, etag);
        return result;
      } catch (e) {
        const conflict = BLOB && (e instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test((e as Error).message)));
        if (!conflict || attempt >= ATTEMPTS) throw e;
        await new Promise((resolve) => setTimeout(resolve, 50 * attempt + Math.random() * 100));
      }
    }
  });
  lock.__felimonsDb = run.catch(() => undefined);
  return run;
}

/** Strips server-only fields before an order is sent to the browser. */
export function publicOrder({ token: _token, userId: _userId, ...order }: DbOrder): Order {
  return order;
}
