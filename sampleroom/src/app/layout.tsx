import type { Metadata, Viewport } from "next";
import { Golos_Text, Young_Serif } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

const young = Young_Serif({ weight: "400", subsets: ["latin"], variable: "--font-young", display: "swap" });
const golos = Golos_Text({ subsets: ["latin"], variable: "--font-golos", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Sample Room", template: "%s · Sample Room" },
  description: "Find a proven product, cut it into niche versions, source them, film them, and keep only what sells.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1a372f", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${young.variable} ${golos.variable}`}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
