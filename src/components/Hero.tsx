"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { photoCredit } from "@/lib/credits";
import { formatPeso } from "@/lib/format";

interface Slide {
  eyebrow: string;
  headline: string;
  sub: string;
  price?: number;
  image?: string;
  alt: string;
  cta: [string, string];
  second: [string, string];
}

/** Shown beside the XT-6 until its photo is added with `npm run photo -- xt-6-white …`. */
const XT6_FEATURES = [
  ["Agile Chassis", "Support and stability underfoot"],
  ["Contagrip outsole", "Grip from trail to street"],
  ["Quicklace", "One pull and go"],
  ["Layered mesh", "Breathable and tough"],
];

export function Hero({ xt6 }: { xt6: { href: string; price?: number; image?: string } }) {
  const slides: Slide[] = [
    {
      eyebrow: "Featured · Step into your best pair", headline: "Salomon XT-6 White",
      sub: "The trail runner that took over the streets. Clean all-white, built for long distances.",
      price: xt6.price, image: xt6.image, alt: "Salomon XT-6 in white",
      cta: ["Shop the XT-6", xt6.href], second: ["All Salomon", "/collections/salomon"],
    },
    {
      eyebrow: "Trail Ready", headline: "Built for rough ground.",
      sub: "Salomon grip for trails, hikes and rainy-season streets.",
      image: "/products/speedcross.webp", alt: "Three Salomon Speedcross trail shoes",
      cta: ["Shop Performance", "/collections/performance"], second: ["Find your size", "/size-chart"],
    },
    {
      eyebrow: "Authentic Kicks. Honest Prices.", headline: "The classics are here.",
      sub: "Samba, Gazelle, Air Force 1 and more, delivered anywhere in the Philippines.",
      image: "/products/gazelle-indoor.webp", alt: "Blue adidas Gazelle Indoor sneakers",
      cta: ["Shop the classics", "/collections/retro-classics"], second: ["Shop all", "/collections/all"],
    },
  ];

  // Slides change only when the shopper chooses one (dots or swipe).
  const [index, setIndex] = useState(0);
  const swipe = useRef<number | null>(null);
  const slide = slides[index];
  const credit = slide.image ? photoCredit(slide.image) : undefined;
  const go = (i: number) => setIndex((i + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="on-ink relative isolate flex min-h-[760px] touch-pan-y flex-col overflow-hidden bg-ink text-paper md:min-h-[820px] lg:min-h-[min(80vh,760px)]"
      onPointerDown={(e) => (swipe.current = e.clientX)}
      onPointerUp={(e) => {
        const d = swipe.current === null ? 0 : e.clientX - swipe.current;
        swipe.current = null;
        if (Math.abs(d) > 60) go(index + (d < 0 ? 1 : -1));
      }}
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_40%,#34332f,transparent_60%)]" />
      <div aria-hidden className="absolute -z-10 h-[140%] w-16 -translate-y-24 skew-x-[-24deg] bg-gold max-lg:right-6 max-lg:w-8 max-lg:opacity-40 lg:right-[34%]" />
      <p aria-hidden className="display pointer-events-none absolute -bottom-6 left-0 -z-10 whitespace-nowrap text-[22vw] text-paper/[0.04]">{index === 0 ? "XT-6" : "FELIMON’S"}</p>

      <div className="wrap grid flex-1 content-center items-center gap-6 py-6 md:py-10 lg:grid-cols-2 lg:gap-10" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`} aria-live="polite">
        <div>
          <p className="eyebrow text-gold">{slide.eyebrow}</p>
          {index === 0 ? <h1 className="display mt-3 text-4xl md:text-7xl xl:text-[5.5rem]">{slide.headline}</h1> : <p className="display mt-3 text-4xl md:text-7xl xl:text-[5.5rem]">{slide.headline}</p>}
          <p className="mt-4 max-w-md text-paper/80 md:text-lg">{slide.sub}</p>
          {slide.price && <p className="display mt-4 text-3xl text-gold">{formatPeso(slide.price)}</p>}
          <div className="mt-6 grid grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-3">
            <Link href={slide.cta[1]} className="btn btn-accent">{slide.cta[0]}</Link>
            <Link href={slide.second[1]} className="btn !border-paper text-paper hover:bg-paper hover:!text-ink">{slide.second[0]}</Link>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-xl">
          <div>
            {slide.image ? (
              <div className="relative aspect-[16/11] rounded-full bg-[radial-gradient(closest-side,rgb(246_243_236/0.28),transparent)]">
                <Image src={slide.image} alt={slide.alt} fill priority={index === 0} sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain drop-shadow-[0_24px_24px_rgb(0_0_0/0.6)]" />
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-px border border-paper/15 bg-paper/15">
                {XT6_FEATURES.map(([title, text], i) => (
                  <li key={title} className="bg-ink/90 p-4 md:p-7">
                    <span className="display text-2xl text-gold md:text-3xl">0{i + 1}</span>
                    <span className="mt-2 block font-semibold">{title}</span>
                    <span className="block text-sm text-paper/65">{text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {credit && (
            <figcaption className="mt-2 text-right text-[10px] text-paper/50">
              Photo: {credit.artist}, {credit.license}. <Link href="/credits" className="underline">Credits</Link>
            </figcaption>
          )}
        </figure>
      </div>

      <div className="wrap flex items-center gap-2 pb-4">
        {slides.map((s, i) => (
          <button key={s.headline} type="button" className="grid h-11 w-14 place-items-center" aria-label={`Show slide ${i + 1}: ${s.headline}`} aria-current={i === index} onClick={() => go(i)}>
            <span className={`h-1 w-full transition-colors ${i === index ? "bg-gold" : "bg-paper/30"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
