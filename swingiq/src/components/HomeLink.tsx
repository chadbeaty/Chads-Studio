"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { usePlayers } from "./PlayerProvider";

/**
 * A link inside the app, home by default. For a hitter, home is an app screen; for a visitor it's the static landing page, which the app router
 * can't load in place (asking it to is a 404), so visitors get an ordinary link.
 */
export function HomeLink({ href = "/", children, ...props }: Omit<ComponentProps<"a">, "ref">) {
  const { player } = usePlayers();
  if (player || href !== "/") {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/" {...props}>
      {children}
    </a>
  );
}
