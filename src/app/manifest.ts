import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Recoup",
    short_name: "Recoup",
    description: "AI that gets your money back: delayed flights, unpaid invoices and unwanted charges.",
    start_url: "/chat",
    display: "standalone",
    background_color: "#FAFAF7",
    theme_color: "#0F5132",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
