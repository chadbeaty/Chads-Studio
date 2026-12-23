import type { MetadataRoute } from "next";
import { SITE } from "@/brand/site";
import { BAT_PAGE_BRANDS, brandSlug } from "@/lib/batcatalog";

/** The pages worth finding in search. Terms and Contact join once they have real content (owner TODO). */
export default function sitemap(): MetadataRoute.Sitemap {
  const bats = ["/slowpitch-bats", ...BAT_PAGE_BRANDS.map((b) => `/slowpitch-bats/${brandSlug(b.brand)}`)];
  return ["", "/sample", "/guide", "/how-it-works", "/start", "/privacy", ...bats].map((path) => ({ url: `${SITE.url}${path}` }));
}
