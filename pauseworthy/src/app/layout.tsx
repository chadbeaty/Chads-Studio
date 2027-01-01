import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { SITE } from "@/content/site";
import "./globals.css";

const display = localFont({ src: "./fonts/bricolage.woff2", variable: "--display", weight: "800", declarations: [{ prop: "font-stretch", value: "75% 100%" }], display: "swap" });
const text = localFont({ src: "./fonts/commissioner.woff2", variable: "--text", weight: "400 700", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `UGC-style video ads, made for you | ${SITE.name}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  robots: SITE.indexable ? undefined : { index: false, follow: false },
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US", images: [{ url: "/og.png", width: 1200, height: 630, alt: `${SITE.name}. ${SITE.tagline}` }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#FF6848" };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <Script src="/count.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
