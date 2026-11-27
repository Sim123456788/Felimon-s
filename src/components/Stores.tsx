import { Clock, MapPin, Phone } from "lucide-react";
import branches from "@/data/branches.json";
import { siteConfig } from "@/lib/siteConfig";

export function Stores() {
  return (
    <ul className="space-y-6">
      {branches.map((b) => (
        <li key={b.name} className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <div className="border border-line bg-white p-6">
            <p className="eyebrow text-gold-dark">{b.region}</p>
            <h2 className="display mt-1 text-2xl">{b.name}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3"><MapPin size={18} className="shrink-0" />{b.address}</li>
              <li className="flex gap-3"><Clock size={18} className="shrink-0" />{siteConfig.hours}</li>
              <li className="flex gap-3"><Phone size={18} className="shrink-0" />{siteConfig.phone}</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <a className="btn btn-primary" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(b.mapQuery)}`}>Get directions ↗</a>
              <a className="btn btn-secondary" href="/checkout">Order for store pickup</a>
            </div>
          </div>
          <iframe
            title={`Map of ${b.name}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(b.mapQuery)}&z=13&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="min-h-80 w-full border border-line bg-white"
          />
        </li>
      ))}
    </ul>
  );
}
