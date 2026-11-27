import type { MetadataRoute } from "next";
import { CHARACTERS } from "@/lib/characters";
import { fetchCreatorLooks } from "@/lib/db";
import { SERIES } from "@/lib/series";
import { siteUrl } from "@/lib/site";
import { getAllChats } from "@/lib/store";

// 🔎 Google ko batao site pe kaun kaun se page hain
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const chats = await getAllChats();
  const creators = await fetchCreatorLooks().catch(() => new Map());
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly") => ({
    url: `${base}${path}`,
    priority,
    changeFrequency,
  });
  return [
    page("/", 1, "daily"),
    page("/facts", 0.9, "daily"),
    page("/log", 0.8, "daily"),
    page("/timeline", 0.8, "daily"),
    page("/baat", 0.8),
    page("/exam", 0.8, "daily"),
    page("/series", 0.7),
    page("/challenge", 0.6, "daily"),
    page("/top", 0.5, "daily"),
    ...SERIES.map((s) => page(`/series/${s.id}`, 0.6)),
    ...CHARACTERS.map((c) => page(`/baat/${c.id}`, 0.6, "monthly")),
    ...chats.map((c) => ({
      url: `${base}/chat/${c.slug}`,
      lastModified: c.createdAt ? new Date(c.createdAt) : undefined,
      changeFrequency: "monthly" as const,
      priority: c.author ? 0.5 : 0.7,
    })),
    ...[...creators.keys()].map((name) => page(`/u/${encodeURIComponent(name)}`, 0.3)),
  ];
}
