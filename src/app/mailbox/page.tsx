import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Page } from "@/components/Page";
import { readDb } from "@/server/db";
import { mailboxEnabled } from "@/server/mail";

export const metadata: Metadata = { title: "Test Inbox", robots: { index: false } };

export default async function MailboxPage() {
  await connection();
  if (!mailboxEnabled()) notFound();
  const emails = (await readDb()).emails;
  return (
    <Page title="Test Inbox" intro="Every email the store would send appears here instead of going out. Only available while testing.">
      {emails.length ? (
        <ul className="divide-y divide-line border border-line bg-white">
          {emails.map((e) => (
            <li key={e.id}>
              <Link href={`/mailbox/${e.id}`} className="grid gap-1 p-4 hover:bg-paper md:grid-cols-[1fr_2fr_auto] md:gap-4">
                <span className="truncate text-sm text-stone">{e.to}</span>
                <span className="truncate font-medium">{e.subject}</span>
                <time className="text-xs text-stone" dateTime={e.sentAt}>{new Date(e.sentAt).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}</time>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-stone">No emails yet. Register, place an order or join the newsletter to see one here.</p>
      )}
    </Page>
  );
}
