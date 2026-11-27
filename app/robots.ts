import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// 🔎 Google kya padhe, kya nahi
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/profile", "/saved", "/banao", "/search"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
