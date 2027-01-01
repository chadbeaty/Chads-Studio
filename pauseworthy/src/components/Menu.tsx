"use client";

import Link from "next/link";
import { useRef } from "react";
import { CTA, NAV } from "@/content/site";

export function Menu() {
  const box = useRef<HTMLDetailsElement>(null);
  const close = () => box.current?.removeAttribute("open");
  return (
    <details
      className="menu"
      ref={box}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        close();
        box.current?.querySelector("summary")?.focus();
      }}
    >
      <summary>Menu</summary>
      <nav aria-label="Menu">
        {[...NAV, CTA.primary].map((n) => (
          <Link key={n.href} href={n.href} onClick={close}>{n.label}</Link>
        ))}
      </nav>
    </details>
  );
}
