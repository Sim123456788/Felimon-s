/** Everything the business is likely to change lives here. Values marked "placeholder" need real details. */
export const siteConfig = {
  name: "Felimon’s",
  tagline: "Step Into Your Best Pair.",
  description: "Authentic sneakers and footwear for Men, Women and Youth, delivered nationwide across the Philippines. Authentic Kicks. Honest Prices.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  address: "Iloilo City, Iloilo 5000, Philippines",
  city: "Iloilo City",
  region: "Western Visayas",
  hours: "Daily, 10:00 AM to 8:00 PM", // placeholder: confirm opening hours
  phone: "+63 900 000 0000", // placeholder
  email: "hello@example.com", // placeholder: also receives team sales and contact inquiries
  facebook: "https://www.facebook.com/", // placeholder
  instagram: "https://www.instagram.com/", // placeholder
  tiktok: "https://www.tiktok.com/", // placeholder
  freeShippingThreshold: 5000,
  memberDiscount: 0.1,
  welcomeCode: "WELCOME10",
  welcomeDiscount: 0.1,
  slidePromo: { minPairs: 2, discount: 0.2, ends: "2026-12-31T23:59:59+08:00" }, // placeholder end date
  delivery: [
    { id: "standard", label: "Standard delivery", eta: "3 to 7 business days", fee: 150, freeEligible: true },
    { id: "express", label: "Express delivery", eta: "1 to 3 business days", fee: 300, freeEligible: false },
    { id: "pickup", label: "Store pickup, Iloilo City", eta: "Ready in 1 to 2 days", fee: 0, freeEligible: false },
  ],
  payments: ["GCash", "Maya", "Credit/Debit Card", "Cash on Delivery", "Bank Transfer"],
  /** Paid through the test payment page. */
  onlinePayments: ["GCash", "Maya", "Credit/Debit Card"],
  /** Payments, login and email run locally in test mode until real providers are connected. */
  testMode: true,
  testBank: { bank: "TEST BANK (not a real account)", name: "Felimon’s", number: "0000-0000-0000" },
} as const;
