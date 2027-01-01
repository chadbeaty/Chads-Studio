import type { MetadataRoute } from "next";
import { INDUSTRIES } from "@/content/industries";
import { SITE } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/pricing", "/industries", ...INDUSTRIES.map((i) => `/industries/${i.slug}`), "/free-ad-concepts", "/how-we-use-ai", "/privacy"];
  return pages.map((p) => ({ url: SITE.url + (p || "/") }));
}
