import type { Metadata, Viewport } from "next";
import { Besley, Wix_Madefor_Text } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const besley = Besley({ subsets: ["latin"], variable: "--font-besley", style: ["normal", "italic"] });
const wix = Wix_Madefor_Text({ subsets: ["latin"], variable: "--font-wix" });
export const metadata: Metadata = {
  title: { default: "TaxReturn IQ", template: "%s | TaxReturn IQ" },
  description: "Load your W-2. We work your 2025 federal return every way the rules allow and show you the one that pays the most.",
  robots: { index: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fbfcfa" };

export default async function Root({ children }: { children: React.ReactNode }) {
  await headers(); // Rendered per request so every script carries a fresh security code.
  return <html lang="en" className={`${besley.variable} ${wix.variable}`}><body>{children}</body></html>;
}
