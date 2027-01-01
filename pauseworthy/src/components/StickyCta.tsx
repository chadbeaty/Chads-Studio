"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CTA } from "@/content/site";

/** Phone only. Shows up once the page's own buttons have scrolled away, and steps aside when one comes back. */
export function StickyCta() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  const off = path.startsWith("/free-ad-concepts");
  useEffect(() => {
    const own = [...document.querySelectorAll("[data-cta]")];
    const visible = new Set<Element>();
    const watch = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      setShow(visible.size === 0);
    });
    own.forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [path]);
  if (off) return null;
  return (
    <aside className="sticky" aria-label="Get started" data-show={show || undefined} inert={!show}>
      <Link href={CTA.primary.href} className="button" data-track="cta-sticky">{CTA.primary.label}</Link>
    </aside>
  );
}
