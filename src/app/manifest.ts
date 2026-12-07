import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/** The installable app: its name, colours and icons (the graduation cap). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Best Chapter of Our Lives — SRKR CSE 2023–27",
    short_name: "Our Best Chapter",
    description: "SRKR CSE, Batch 2023–2027: our classroom, our people and our memories.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#2c1470",
    theme_color: "#2c1470",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
