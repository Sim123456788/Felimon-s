import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/Page";
import { readDb } from "@/server/db";
import { mailboxEnabled } from "@/server/mail";

export const metadata: Metadata = { title: "Test Email", robots: { index: false } };

export default async function EmailPage({ params }: { params: Promise<{ id: string }> }) {
  if (!mailboxEnabled()) notFound();
  const { id } = await params;
  const email = (await readDb()).emails.find((e) => e.id === id);
  if (!email) notFound();
  return (
    <Page title={email.subject} crumbs={[["Test Inbox", "/mailbox"], [email.subject]]}>
      <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-stone">To</dt><dd>{email.to}</dd>
        <dt className="text-stone">Sent</dt><dd>{new Date(email.sentAt).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}</dd>
      </dl>
      {/* Sandboxed: the email's HTML can't run scripts or touch this page. */}
      <iframe title={`Email: ${email.subject}`} srcDoc={email.html} sandbox="allow-popups allow-popups-to-escape-sandbox" className="h-[75vh] w-full border border-line bg-white" />
    </Page>
  );
}
