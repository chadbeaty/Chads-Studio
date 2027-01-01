import type { MetadataRoute } from "next";
import { INDUSTRIES } from "@/content/industries";
import { CTA, SITE } from "@/content/site";
import { STUDIES } from "@/content/studies";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/how-it-works", "/services", "/work", ...STUDIES.map((s) => `/work/${s.slug}`), "/industries", ...INDUSTRIES.map((i) => `/industries/${i.slug}`), "/pricing", CTA.primary.href, "/standards", "/privacy"];
  return pages.map((p) => ({ url: SITE.url + (p || "/") }));
}
