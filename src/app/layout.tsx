import type { Metadata, Viewport } from "next";
import { Archivo_Black, Inter } from "next/font/google";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { SearchPanel } from "@/components/SearchPanel";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const archivo = Archivo_Black({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} Footwear | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: { type: "website", siteName: siteConfig.name, locale: "en_PH", title: `${siteConfig.name} Footwear`, description: siteConfig.description },
};

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH" className={`${inter.variable} ${archivo.variable}`}>
      <body className="font-sans">
        <a href="#main" className="sr-only z-50 bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
        <AnnouncementBar />
        <Header />
        <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">{children}</main>
        <Footer />
        <SearchPanel />
        <CartDrawer />
        <Providers />
      </body>
    </html>
  );
}
