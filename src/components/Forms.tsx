"use client";

import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { siteConfig } from "@/lib/siteConfig";
import { api } from "@/lib/store";

export function validate(name: string, value: string, rules: { required?: boolean; type?: string; minLength?: number; pattern?: string }) {
  const v = value.trim();
  if (rules.required && !v) return `Enter your ${name.toLowerCase()}.`;
  if (v && rules.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email, like name@example.com.";
  if (v && rules.minLength && v.length < rules.minLength) return `${name} needs at least ${rules.minLength} characters.`;
  if (v && rules.pattern && !new RegExp(`^(?:${rules.pattern})$`).test(v)) return `Check the format of your ${name.toLowerCase()}.`;
  return "";
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; hint?: string; as?: "input" | "textarea" | "select"; children?: ReactNode };

export function Field({ label, name, error, hint, as = "input", children, ...rest }: FieldProps) {
  const Tag = as as "input";
  const id = rest.id ?? `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}{!rest.required && <span className="text-stone"> (optional)</span>}</label>
      <Tag {...rest} id={id} name={name} className="field" aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-note` : undefined} {...(as === "textarea" ? ({ rows: 4 } as object) : {})}>
        {children}
      </Tag>
      {(error || hint) && <p id={`${id}-note`} className={`mt-1 text-xs ${error ? "text-sale" : "text-stone"}`}>{error || hint}</p>}
    </div>
  );
}

/** Reads a form, validates every named control and focuses the first invalid one. */
export function useFormCheck() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const check = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found: Record<string, string> = {};
    const values: Record<string, string> = {};
    for (const el of Array.from(form.elements) as HTMLInputElement[]) {
      if (!el.name) continue;
      if ((el.type === "radio" || el.type === "checkbox") && !el.checked) continue;
      values[el.name] = el.value.trim();
      const label = el.labels?.[0]?.firstChild?.textContent ?? el.name;
      const message = validate(label, el.value, {
        required: el.required,
        type: el.type,
        minLength: el.minLength > 0 ? el.minLength : undefined,
        pattern: el.getAttribute("pattern") ?? undefined,
      });
      if (message) found[el.name] = message;
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return null;
    }
    return values;
  };
  return { errors, check, setErrors };
}

/** Shows a link to the test inbox when the server saved an email there. */
export function InboxLink({ href, dark = false }: { href?: string; dark?: boolean }) {
  if (!href) return null;
  return <a href={href} className={`mt-1 inline-block py-1 text-xs font-semibold underline ${dark ? "text-gold" : ""}`}>View the email in the test inbox →</a>;
}

export function Newsletter({ dark = false, id }: { dark?: boolean; id: string }) {
  const { errors, check, setErrors } = useFormCheck();
  const [done, setDone] = useState<{ preview?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (done)
    return (
      <div role="status" className="border border-gold p-4 text-sm">
        <p>You’re on the list. Use code <strong className="tracking-widest">{siteConfig.welcomeCode}</strong> at checkout for {siteConfig.welcomeDiscount * 100}% off your first order.{siteConfig.testMode ? " (Test mode: no email is sent yet.)" : " We emailed it to you too."}</p>
        <InboxLink href={done.preview} dark={dark} />
      </div>
    );
  return (
    <form noValidate onSubmit={async (e) => {
      const v = check(e);
      if (!v) return;
      setBusy(true);
      try {
        setDone(await api<{ preview?: string }>("/api/newsletter", v));
      } catch (err) {
        setErrors({ email: (err as Error).message });
      }
      setBusy(false);
    }}>
      <div className={`flex flex-col gap-2 ${dark ? "" : "md:flex-row"}`}>
        <div className="flex-1">
          <label htmlFor={id} className="sr-only">Email address</label>
          <input id={id} name="email" type="email" required autoComplete="email" placeholder="Email address" className="field" aria-invalid={Boolean(errors.email)} aria-describedby={`${id}-note`} />
        </div>
        <button type="submit" className="btn btn-accent" disabled={busy}>{busy ? "Joining…" : `Get ${siteConfig.welcomeDiscount * 100}% off`}</button>
      </div>
      <p id={`${id}-note`} className={`mt-2 text-xs ${errors.email ? (dark ? "text-gold" : "text-sale") : "opacity-70"}`} role={errors.email ? "alert" : undefined}>
        {errors.email || <>We only send store news. Unsubscribe anytime. See our <a href="/privacy" className="underline">Privacy Policy</a>.</>}
      </p>
    </form>
  );
}
