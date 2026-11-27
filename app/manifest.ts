import type { MetadataRoute } from "next";

// Isse phone pe "Add to Home screen" karke website app jaisi chalti hai (PWA)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chat Itihaas",
    short_name: "Chat Itihaas",
    description: "Itihaas, par group chat mein 😂",
    start_url: "/",
    display: "standalone",
    background_color: "#14213d",
    theme_color: "#14213d",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
