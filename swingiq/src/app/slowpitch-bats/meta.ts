import type { Metadata } from "next";
import { SITE } from "@/brand/site";

/** Title, description, address and link preview for a public bat page, so a share in a group chat says what it is. */
export function batPageMeta(path: string, title: string, description: string): Metadata {
  const images = ["/opengraph-image"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE.name, url: path, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
