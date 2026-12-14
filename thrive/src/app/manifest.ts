import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Thrive",
    short_name: "Thrive",
    description: "One small, research-backed thing to do with your child today.",
    start_url: "/",
    display: "standalone",
    background_color: "#f2efe8",
    theme_color: "#f2efe8",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
