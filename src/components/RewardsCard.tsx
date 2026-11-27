"use client";

import Image from "next/image";
import { RotateCw } from "lucide-react";
import { useState } from "react";
import { code39 } from "@/lib/barcode";
import { siteConfig } from "@/lib/siteConfig";
import { useStore } from "@/lib/store";

const spaced = (n: string) => n.replace(/(.{4})/g, "$1 ").trim();

/** The membership card. It stays still until tapped, then flips to show a scannable barcode. */
export function RewardsCard() {
  const user = useStore((s) => s.user);
  const [flipped, setFlipped] = useState(false);
  const number = user?.memberNo ?? "000000000000";
  const name = user?.name ?? "Your Name";
  const since = user ? new Date(user.since).toLocaleDateString("en-PH", { month: "2-digit", year: "2-digit", timeZone: "Asia/Manila" }) : "MM/YY";
  const barcode = code39(number);

  const face = "absolute inset-0 overflow-hidden rounded-[4.5cqw] [backface-visibility:hidden]";
  // Brushed black metal with a moving highlight.
  const metal = "repeating-linear-gradient(100deg, rgb(255 255 255 / 0.025) 0 1px, transparent 1px 3px), linear-gradient(135deg, #2a2a2e 0%, #0b0b0c 45%, #1c1b1a 100%)";
  const foil = "bg-[linear-gradient(100deg,#8f6f28,#f3dc97_35%,#c9a24b_55%,#fff0bf_75%,#9c7a2e)] bg-clip-text text-transparent";

  return (
    <figure className="mx-auto w-full max-w-[440px] [container-type:inline-size]">
      <button
        type="button"
        className="block aspect-[1.586] w-full text-left [perspective:1200px]"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={user ? `Rewards card for ${name}, member number ${spaced(number)}. Flip card.` : "Sample Felimon’s Rewards card. Flip card."}
      >
        <div className="h-full w-full [transform-style:preserve-3d]">
          <div className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: flipped ? "rotateY(180deg)" : undefined }}>
            <div className={`${face} border border-white/15 text-paper shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)]`} style={{ background: metal }}>
              <span aria-hidden className="absolute -right-[8%] -top-[20%] h-[150%] w-[13%] skew-x-[-24deg] bg-gradient-to-b from-gold/80 to-gold/20" />
              <span aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(105deg, transparent 3%, rgb(255 255 255 / 0.13) 25%, transparent 47%)" }} />
              <div className="relative flex h-full flex-col justify-between p-[6cqw]">
                <div className="flex items-start gap-[3cqw]">
                  <Image src="/brand/felimons-mark-gold.svg" alt="" width={200} height={200} unoptimized className="w-[14cqw]" />
                  <span>
                    <span className={`display block text-[6.2cqw] ${foil}`}>Felimon’s</span>
                    <span className="block text-[2.4cqw] font-semibold uppercase tracking-[0.45em] text-paper/70">Rewards</span>
                  </span>
                </div>
                <p className={`font-mono text-[6.4cqw] font-semibold tracking-[0.14em] ${foil}`}>{spaced(number)}</p>
                <div className="flex items-end justify-between gap-2 uppercase">
                  <p className="min-w-0">
                    <span className="block text-[2.2cqw] tracking-[0.2em] text-paper/55">Member</span>
                    <span className="block truncate text-[4cqw] font-semibold tracking-wider">{name}</span>
                  </p>
                  <p className="shrink-0 text-right">
                    <span className="block text-[2.2cqw] tracking-[0.2em] text-paper/55">Since</span>
                    <span className="block font-mono text-[3.8cqw]">{since}</span>
                  </p>
                </div>
              </div>
            </div>
            <div className={`${face} border border-white/15 text-paper [transform:rotateY(180deg)]`} style={{ background: metal }}>
              <div className="mt-[6cqw] h-[11cqw] bg-black" />
              <div className="mx-[6cqw] mt-[4cqw] rounded-[1.5cqw] bg-white px-[4cqw] pb-[1.5cqw] pt-[3cqw] text-ink">
                <svg viewBox={`0 0 ${barcode.width} 40`} preserveAspectRatio="none" className="h-[16cqw] w-full" aria-hidden shapeRendering="crispEdges">
                  {barcode.bars.map(([x, w]) => <rect key={x} x={x} width={w} height="40" fill="#000" />)}
                </svg>
                <p className="text-center font-mono text-[3.2cqw] tracking-[0.25em]">{spaced(number)}</p>
              </div>
              <p className="mx-[6cqw] mt-[3cqw] text-[2.5cqw] leading-relaxed text-paper/60">
                Present this card in store. {siteConfig.memberDiscount * 100}% off select full-priced items. Not transferable. {siteConfig.address}.
              </p>
            </div>
          </div>
        </div>
      </button>
      <figcaption className="mt-3 flex items-center justify-center gap-2 text-xs opacity-70">
        <RotateCw size={14} aria-hidden />{user ? "Tap the card to show your barcode" : "Sample card. Tap to flip."}
      </figcaption>
    </figure>
  );
}
