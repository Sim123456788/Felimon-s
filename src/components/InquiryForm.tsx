"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/siteConfig";
import { api } from "@/lib/store";
import { Field, InboxLink, useFormCheck } from "./Forms";

export function InquiryForm({ type }: { type: "team" | "contact" }) {
  const { errors, check, setErrors } = useFormCheck();
  const [done, setDone] = useState("");
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (done)
    return (
      <div role="status" className="border border-gold bg-white p-6">
        <p className="display text-2xl">Salamat, {done}!</p>
        <p className="mt-2 text-sm text-stone">
          {siteConfig.testMode ? "Your message was saved, but this store is in test mode and messages aren’t delivered yet. Please call or visit us." : "We received your message and emailed you a copy. Expect a reply within 1 to 2 business days."}
        </p>
        <InboxLink href={preview} />
        <button type="button" className="btn btn-secondary mt-4" onClick={() => setDone("")}>Send another</button>
      </div>
    );
  return (
    <form noValidate className="grid gap-3 border border-line bg-white p-5 md:grid-cols-2" onSubmit={async (e) => {
      const v = check(e);
      if (!v) return;
      setBusy(true);
      setError("");
      try {
        const res = await api<{ preview?: string }>("/api/inquiries", { ...v, type });
        setPreview(res.preview);
        setDone(v.name.split(" ")[0]);
      } catch (err) {
        const { message, field } = err as Error & { field?: string };
        if (field) setErrors({ [field]: message });
        else setError(message);
      }
      setBusy(false);
    }}>
      <Field label="Your name" name="name" required autoComplete="name" error={errors.name} />
      <Field label="Email" name="email" type="email" required autoComplete="email" error={errors.email} />
      {type === "team" ? (
        <>
          <Field label="Team name" name="team" required error={errors.team} />
          <Field label="Quantity" name="quantity" type="number" min={6} required inputMode="numeric" pattern="([6-9]|[1-9]\d{1,3})" hint="Minimum of 6 pairs or pieces" error={errors.quantity} />
          <div className="md:col-span-2">
            <Field label="Sport" name="sport" required as="select" error={errors.sport} defaultValue="">
              <option value="" disabled>Choose a sport</option>
              {["Basketball", "Volleyball", "Running", "Football", "Other"].map((s) => <option key={s}>{s}</option>)}
            </Field>
          </div>
        </>
      ) : (
        <div className="md:col-span-2"><Field label="Subject" name="subject" required error={errors.subject} /></div>
      )}
      <div className="md:col-span-2"><Field label="Message" name="message" required as="textarea" minLength={10} error={errors.message} /></div>
      {error && <p role="alert" className="text-sm text-sale md:col-span-2">{error}</p>}
      <button className="btn btn-primary md:col-span-2" disabled={busy}>{busy ? "Sending…" : "Send inquiry"}</button>
    </form>
  );
}
