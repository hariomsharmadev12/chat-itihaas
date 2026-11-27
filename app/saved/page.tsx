import type { Metadata } from "next";
import { L } from "@/components/lang";
import SavedList from "@/components/SavedList";
import { getAllChats } from "@/lib/store";

export const metadata: Metadata = { title: "Saved chats", robots: { index: false } };

// 🔖 Jo chats save kiye (sirf is browser mein yaad hain)
export default async function SavedPage() {
  const chats = (await getAllChats()).map((c) => ({
    slug: c.slug,
    group: c.group,
    hook: c.hook,
    en: c.en && { group: c.en.group, hook: c.en.hook },
    hd: c.hd && { group: c.hd.group, hook: c.hd.hook },
    cover: c.cover,
    short: c.members[0]?.short ?? "??",
    author: c.author,
  }));
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),24px)] pb-10 lg:px-10 lg:py-12">
      <h1 className="font-display text-[28px] leading-none font-extrabold lg:text-5xl"><L hi="Saved" en="Saved" /> 🔖</h1>
      <SavedList chats={chats} />
    </main>
  );
}
