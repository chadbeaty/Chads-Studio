import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Courier_Prime, Rethink_Sans } from "next/font/google";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", display: "swap", style: ["normal", "italic"], weight: ["500", "600", "700", "800"] });
const rethink = Rethink_Sans({ subsets: ["latin"], variable: "--font-rethink", display: "swap", weight: ["400", "500", "600", "700", "800"] });
const courier = Courier_Prime({ subsets: ["latin"], variable: "--font-courier", display: "swap", weight: ["400", "700"] });

const site =
  process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Off the Record: change the decision, rewrite the world", template: "%s · Off the Record" },
  description: "A satirical alternate-reality game. Make the call, rewrite history, crack fictional conspiracies, cause glorious chaos. Three-minute games, a new crisis every day.",
  applicationName: "Off the Record",
  appleWebApp: { capable: true, title: "Off the Record", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0f0e0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${rethink.variable} ${courier.variable}`}>
      <body className="min-h-dvh antialiased">
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
          </filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
