import type { MetadataRoute } from "next";
import { SITE } from "@/brand/site";

/** The pages worth finding in search. Terms and Contact join once they have real content (owner TODO). */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/sample", "/guide", "/how-it-works", "/start", "/privacy"].map((path) => ({ url: `${SITE.url}${path}` }));
}
