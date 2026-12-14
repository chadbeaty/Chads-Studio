import type { Metadata, Viewport } from "next";
import { Literata, Red_Hat_Text, Shantell_Sans } from "next/font/google";
import "./globals.css";
import { Boot } from "@/components/Boot";

const literata = Literata({ subsets: ["latin"], variable: "--font-literata", display: "swap", weight: ["500", "600", "700"] });
const redhat = Red_Hat_Text({ subsets: ["latin"], variable: "--font-redhat", display: "swap", weight: ["400", "500", "600", "700"] });
const shantell = Shantell_Sans({ subsets: ["latin"], variable: "--font-shantell", display: "swap", weight: ["500"] });

const site =
  process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Thrive: what to do with your child today", template: "%s · Thrive" },
  description: "One small, research-backed thing to do with your child today. About 15 minutes. Clear steps, honest science.",
  applicationName: "Thrive",
  appleWebApp: { capable: true, title: "Thrive", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f2efe8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${literata.variable} ${redhat.variable} ${shantell.variable}`}>
      <body className="min-h-dvh antialiased">
        <Boot />
        {children}
      </body>
    </html>
  );
}
