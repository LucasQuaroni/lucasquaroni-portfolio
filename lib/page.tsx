import { Anybody, Instrument_Sans } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { content, type Lang } from "./content";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const viewport: Viewport = { themeColor: "#9fd4f6" };

export function metadataFor(lang: Lang): Metadata {
  const t = content[lang];
  const path = lang === "es" ? "/" : "/en";
  return {
    metadataBase: new URL(site),
    title: t.title,
    description: t.description,
    verification: { google: "E7J99Gr_8GU79DC4g6K-TtuxC5i2z37VCsDEtDleWQg" },
    alternates: { canonical: path, languages: { es: "/", en: "/en", "x-default": "/" } },
    openGraph: {
      title: t.title,
      description: t.description,
      url: path,
      type: "profile",
      locale: lang === "es" ? "es_AR" : "en_US",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t.title }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${display.variable} ${text.variable}`}>{children}</body>
    </html>
  );
}
