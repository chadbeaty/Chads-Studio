import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "connect-src 'self'",
  "font-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Addresses from before January 2027, when the site sold to local businesses too.
    const moved: [string, string][] = [
      ["/free-ad-concepts", "/free-competitor-ad-analysis"],
      ["/free-ad-concepts/sent", "/free-competitor-ad-analysis/sent"],
      ["/how-we-use-ai", "/standards"],
      ["/industries/beauty-and-skincare", "/industries/skincare-and-beauty"],
      ["/industries/fitness-and-wellness", "/industries/fitness"],
      ["/industries/saas-and-technology", "/industries/saas"],
      ["/industries/:old(ecommerce|home-services|med-spas-and-dentists|restaurants-and-hospitality|real-estate)", "/industries"],
    ];
    return moved.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      { source: "/for/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }, { key: "Referrer-Policy", value: "no-referrer" }] },
      { source: "/work/:file(.*\\.(?:avif|webp|mp4|vtt))", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
};

export default nextConfig;
