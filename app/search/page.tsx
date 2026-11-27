import type { Metadata } from "next";
import SearchView from "@/components/SearchView";
import { getCommunity, getWeeklyTop } from "@/lib/store";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

// 🔎 Insta jaisa search: logon ko @naam se dhoondo (aur chats bhi)
export default async function SearchPage() {
  const [{ creators }, { stories }] = await Promise.all([getWeeklyTop(), getCommunity()]);
  // Suggestions: is hafte ke top creators + aaj post karne wale
  const seen = new Set<string>();
  const suggested = [
    ...creators.map((c) => ({ name: c.name, look: c.best.authorLook, note: `❤️ ${c.likes} · ${c.chats}` })),
    ...stories.map((s) => ({ name: s.name, look: s.look, note: "" })),
  ].filter((s) => !seen.has(s.name) && seen.add(s.name));
  return <SearchView suggested={suggested.slice(0, 12)} />;
}
