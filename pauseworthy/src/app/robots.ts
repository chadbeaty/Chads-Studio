import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

// Pages also carry their own noindex until a real domain is set, so crawling stays allowed: a blocked page can't be read,
// and a page that can't be read can't say "don't list me".
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/desk", "/api/"] }, sitemap: SITE.indexable ? `${SITE.url}/sitemap.xml` : undefined };
}
