const peso = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 });

export const formatPeso = (n: number) => `₱${peso.format(Math.round(n))}`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-PH", { month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(iso));

export const titleCase = (s: string) => s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
