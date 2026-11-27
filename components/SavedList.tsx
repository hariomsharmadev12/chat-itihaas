"use client";

import Link from "next/link";
import { Avatar } from "./ChatLine";
import { L, useT } from "./lang";
import { SAVED_KEY, useLocalSet } from "./local";

type Item = { slug: string; group: string; hook: string; en?: { group: string; hook: string }; hd?: { group: string; hook: string }; cover: string; short: string; author?: string };

export default function SavedList({ chats }: { chats: Item[] }) {
  const saved = useLocalSet(SAVED_KEY);
  const t = useT();
  const bySlug = new Map(chats.map((c) => [c.slug, c]));
  const items = [...saved.list].reverse().flatMap((s) => bySlug.get(s) ?? []);

  if (!items.length)
    return (
      <p className="glass rounded-2xl p-6 text-center text-white/70">
        <L hi="Abhi kuch save nahi kiya. Swipe mein 🔖 dabao, chat yahan aa jaayega." en="Nothing saved yet. Tap 🔖 in Reels and the chat shows up here." />{" "}
        <Link href="/swipe" className="font-semibold text-gold">
          <L hi="Swipe karo →" en="Open Reels →" />
        </Link>
      </p>
    );

  return (
    <ul className="flex flex-col gap-3">
      {items.map((c) => (
        <li key={c.slug} className="glass flex items-center gap-3 rounded-2xl bg-night/70 p-4">
          <Avatar label={c.short} color={c.cover} size={42} />
          <Link href={`/chat/${c.slug}`} className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{t(c.group, c.en?.group ?? c.group, c.hd?.group ?? c.group)}</span>
            <span className="block truncate text-sm text-white/60">{t(c.hook, c.en?.hook ?? c.hook, c.hd?.hook ?? c.hook)}</span>
          </Link>
          <button type="button" onClick={() => saved.toggle(c.slug, false)} aria-label={t("Save se hatao", "Remove from saved", "सेव से हटाओ")} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10">
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
