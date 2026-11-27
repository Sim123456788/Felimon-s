"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatPeso } from "@/lib/format";
import { siteConfig } from "@/lib/siteConfig";

const messages = [
  { text: `Members get ${siteConfig.memberDiscount * 100}% off select full-priced items. Applied at checkout.` },
  { text: `Free nationwide delivery on orders of ${formatPeso(siteConfig.freeShippingThreshold)} or more.` },
  { text: `Sign up and get ${siteConfig.welcomeDiscount * 100}% off your first online order.`, href: "/account?tab=register" },
];

export function AnnouncementBar() {
  // Messages change only with the arrows.
  const [index, setIndex] = useState(0);
  const move = (d: number) => setIndex((i) => (i + d + messages.length) % messages.length);

  const m = messages[index];
  return (
    <section aria-label="Announcements" className="on-ink bg-ink text-paper">
      <div className="wrap flex items-center justify-between gap-1 !px-1">
        <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous announcement"><ChevronLeft size={16} /></button>
        <p className="flex-1 text-center text-[11px] font-medium uppercase tracking-wider md:text-xs" aria-live="polite">
          {m.href ? <Link href={m.href} className="underline underline-offset-4">{m.text}</Link> : m.text}
        </p>
        <button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next announcement"><ChevronRight size={16} /></button>
      </div>
    </section>
  );
}
