"use client";

import { useEffect, useMemo, useState } from "react";
import { apiTranslate } from "./api";
import { localize, type Chat, type ChatEn } from "@/lib/chats";
import { useLang } from "./lang";

type Tr = "en" | "hd";
// Is page pe ek hi chat do baar translate na ho
const cache = new Map<string, ChatEn>();
const pending = new Map<string, Promise<ChatEn | null>>();

function fetchTr(slug: string, lang: Tr) {
  const key = `${lang}:${slug}`;
  let p = pending.get(key);
  if (!p) {
    p = apiTranslate(slug, lang)
      .then((r) => {
        if (r.en) cache.set(key, r.en);
        return r.en ?? null;
      })
      .catch(() => null);
    pending.set(key, p);
  }
  return p;
}

// Chuni hui bhasha mein chat do. English/हिंदी translation nahi hai toh AI se mangwao (enabled ho tab).
export function useChatInLang(chat: Chat, enabled = true) {
  const lang = useLang();
  const tr: Tr | null = lang === "hi" ? null : lang;
  const key = tr ? `${tr}:${chat.slug}` : "";
  const [fetched, setFetched] = useState<{ key: string; data: ChatEn | null } | null>(null);
  const saved = tr === "en" ? chat.en : tr === "hd" ? chat.hd : undefined;
  const data = tr ? (saved ?? cache.get(key) ?? (fetched?.key === key ? fetched.data : undefined) ?? undefined) : undefined;
  const failed = !!tr && fetched?.key === key && fetched.data === null;
  const need = !!tr && !data && enabled && !failed;

  useEffect(() => {
    if (!need || !tr) return;
    let live = true;
    fetchTr(chat.slug, tr).then((r) => live && setFetched({ key: `${tr}:${chat.slug}`, data: r }));
    return () => {
      live = false;
    };
  }, [need, tr, chat.slug]);

  // Same object rakho (warna auto-play ke timers har render pe restart hote)
  const shown = useMemo(() => (tr && data ? localize(tr === "hd" ? { ...chat, hd: data } : { ...chat, en: data }, tr) : chat), [tr, data, chat]);

  return { lang, chat: shown, translating: need, failed };
}
