import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Know Now – Deutsches Lernkollektiv",
    short_name: "Know Now",
    description: "Lernzettel finden, lernen, teilen.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f9fe",
    theme_color: "#2f7bf5",
    lang: "de",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
