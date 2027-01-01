import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="page-top sent">
          <div className="wrap prose">
            <h1>That page isn&apos;t here.</h1>
            <p>The link may be old, or there may be a typo in it. The work is a good place to start. If someone sent you a private report, ask them for a new link.</p>
            <p><Link href="/work" className="button">See the work</Link></p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
