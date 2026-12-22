import type { MetadataRoute } from "next";
import { SITE } from "@/brand/site";

/** Everything public can be found; the hidden lab and the sign-in callbacks stay out of search. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/lab/", "/auth/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
