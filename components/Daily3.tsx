"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Chat } from "@/lib/chats";
import CardArt from "./CardArt";
import { catText, eraText } from "@/lib/i18n";
import { useLang, useT } from "./lang";
import { SEEN_KEY } from "./Seen";

const noop = () => () => {};

// ☀️ Aaj ke 3: roz 3 chats, ~2 minute. Kitne padh liye, woh bhi dikhe.
export default function Daily3({ chats }: { chats: Chat[] }) {
  const t = useT();
  const lang = useLang();
  const seenRaw = useSyncExternalStore(
    noop,
    () => {
      try {
        return localStorage.getItem(SEEN_KEY) ?? "";
      } catch {
        return "";
      }
    },
    () => "",
  );
  const seen = new Set(seenRaw.split(","));
  const done = chats.filter((c) => seen.has(c.slug)).length;
  const g = (c: Chat) => (lang === "en" ? c.en?.group : lang === "hd" ? c.hd?.group : undefined) ?? c.group;

  return (
    <section aria-labelledby="daily3" className="flex flex-col gap-3 px-4 lg:px-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="daily3" className="font-display text-lg font-bold lg:text-[22px]">
            ☀️ {t("Aaj ke 3", "Today's 3", "आज की 3")} <span className="text-sm font-semibold text-dusk lg:text-base">· {t("2 minute mein", "in 2 minutes", "2 मिनट में")}</span>
          </h2>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="flex gap-1" aria-hidden>
            {chats.map((c) => (
              <span key={c.slug} className={`h-2 w-7 rounded-full ${seen.has(c.slug) ? "bg-[#7ee2a0]" : "bg-white/20"}`} />
            ))}
          </span>
          <span className={done === chats.length ? "text-[#7ee2a0]" : "text-dusk"}>
            {done === chats.length ? t("Aaj ke 3 ho gaye 🎉", "All 3 done 🎉", "आज की 3 हो गईं 🎉") : `${done}/${chats.length}`}
          </span>
        </div>
      </div>
      <ol className="grid gap-2 sm:grid-cols-3 lg:gap-3">
        {chats.map((c, i) => (
          <li key={c.slug}>
            <Link href={`/chat/${c.slug}`} className="group relative flex h-[76px] items-end overflow-hidden rounded-xl sm:h-24 lg:h-28 lg:rounded-2xl ring-1 ring-white/10">
              <CardArt chat={c} />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/10" />
              <span className="absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-night/80 text-xs font-bold lg:h-7 lg:w-7 lg:text-sm">
                {seen.has(c.slug) ? "✓" : i + 1}
              </span>
              <span className="relative px-3 py-2 lg:p-3">
                <span className="block text-xs text-white/70">
                  {catText(c.category, lang)} · {eraText(c.era, lang)}
                </span>
                <span className="line-clamp-1 font-display text-base font-bold text-white lg:text-lg">{g(c)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
