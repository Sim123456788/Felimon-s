"use client";

import { useState } from "react";

// Approximate adult conversions. [US men, US women, UK, EU, foot length in cm]
export const SIZE_ROWS: [string, string, string, string, number][] = [
  ["3.5", "5", "3", "35.5", 22.5], ["4", "5.5", "3.5", "36", 23], ["4.5", "6", "4", "36.5", 23.5], ["5", "6.5", "4.5", "37.5", 23.5],
  ["5.5", "7", "5", "38", 24], ["6", "7.5", "5.5", "38.5", 24], ["6.5", "8", "6", "39", 24.5], ["7", "8.5", "6", "40", 25],
  ["7.5", "9", "6.5", "40.5", 25.5], ["8", "9.5", "7", "41", 26], ["8.5", "10", "7.5", "42", 26.5], ["9", "10.5", "8", "42.5", 27],
  ["9.5", "11", "8.5", "43", 27.5], ["10", "11.5", "9", "44", 28], ["10.5", "12", "9.5", "44.5", 28.5], ["11", "12.5", "10", "45", 29],
  ["12", "13.5", "11", "46", 30], ["13", "14.5", "12", "47.5", 31], ["14", "15.5", "13", "48.5", 32],
];

export function SizeTable({ highlight }: { highlight?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-white text-center text-xs md:text-sm">
        <caption className="sr-only">Shoe size conversion chart</caption>
        <thead className="bg-ink text-paper">
          <tr>{["EU", "US Men", "US Women", "UK", "CM"].map((h) => <th key={h} scope="col" className="px-1 py-2 font-semibold md:px-2">{h}</th>)}</tr>
        </thead>
        <tbody>
          {SIZE_ROWS.map(([men, women, uk, eu, cm], i) => (
            <tr key={men} className={`border-b border-line ${highlight === i ? "bg-gold font-bold" : ""}`}>
              <td className="p-2">{eu}</td><td className="p-2">{men}</td><td className="p-2">{women}</td><td className="p-2">{uk}</td><td className="p-2">{cm}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-stone">Approximate adult conversions. Fit varies by brand and model.</p>
    </div>
  );
}

export function SizeFinder() {
  const [cm, setCm] = useState(26);
  const found = SIZE_ROWS.findIndex((r) => r[4] >= cm);
  const index = found === -1 ? SIZE_ROWS.length - 1 : found;
  const [men, women, uk, eu] = SIZE_ROWS[index];
  return (
    <>
      <section aria-labelledby="finder" className="mb-8 border-2 border-ink bg-white p-5">
        <h2 id="finder" className="display !m-0 text-xl">Size Finder</h2>
        <label htmlFor="foot" className="mt-2 block text-sm">Drag to your foot length: <strong>{cm.toFixed(1)} cm</strong></label>
        <input id="foot" type="range" min={22.5} max={32} step={0.5} value={cm} onChange={(e) => setCm(Number(e.target.value))} className="h-11 w-full accent-ink" aria-valuetext={`${cm} centimeters`} />
        <dl aria-live="polite" className="grid grid-cols-4 gap-2 text-center">
          {[["US Men", men], ["US Women", women], ["UK", uk], ["EU", eu]].map(([k, v]) => (
            <div key={k} className="bg-ink py-3 text-paper"><dt className="text-[10px] uppercase tracking-widest">{k}</dt><dd className="display text-2xl text-gold">{v}</dd></div>
          ))}
        </dl>
      </section>
      <SizeTable highlight={index} />
    </>
  );
}
