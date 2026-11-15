import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "TripSplit - Group Travel Expenses",
    short_name: "TripSplit",
    description:
      "Track group travel expenses, split costs fairly, and settle together.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f4f8fc",
    theme_color: "#0b57d0",
    orientation: "any",
    categories: ["finance", "travel", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
