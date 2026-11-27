"use client";

import Link from "next/link";
import { useState } from "react";
import type { Chat } from "@/lib/chats";
import CommunityCard from "./CommunityCard";
import { useT } from "./lang";

const PER_PAGE = 12;

// 🔥 Trending / 🆕 Naye: logon ke chats ka grid
export default function CommunityFeed({ trending, fresh }: { trending: Chat[]; fresh: Chat[] }) {
  const [tab, setTab] = useState<"trending" | "fresh">("trending");
  const [shown, setShown] = useState(PER_PAGE);
  const list = tab === "trending" ? trending : fresh;
  const t = useT();

  if (!trending.length)
    return (
      <div className="mx-4 flex flex-col items-center gap-3 rounded-3xl bg-night/70 p-10 text-center ring-1 ring-white/10 lg:mx-0">
        <span className="text-5xl">✍️</span>
        <p className="text-lg font-semibold">{t("Abhi tak kisi ne chat nahi daala", "Nobody has posted a chat yet", "अभी तक किसी ने चैट नहीं डाली")}</p>
        <p className="text-dusk">{t("Pehla chat tumhara ho, sab tumhe hi follow karenge 😎", "Post the first one and everyone will follow you 😎", "पहली चैट तुम्हारी हो, सब तुम्हें ही फ़ॉलो करेंगे 😎")}</p>
        <Link href="/banao" className="mt-2 flex min-h-12 items-center rounded-2xl bg-saffron px-6 font-semibold text-ink">
          {t("Chat banao", "Create a chat", "चैट बनाओ")}
        </Link>
      </div>
    );

  return (
    <section className="flex flex-col gap-4 px-4 lg:px-0">
      <div role="tablist" className="flex gap-2 self-start rounded-2xl bg-white/5 p-1">
        {(
          [
            ["trending", t("🔥 Trending", "🔥 Trending", "🔥 ट्रेंडिंग")],
            ["fresh", t("🆕 Naye", "🆕 New", "🆕 नई")],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => {
              setTab(key);
              setShown(PER_PAGE);
            }}
            className={`min-h-11 rounded-xl px-5 font-semibold transition ${tab === key ? "bg-white text-ink" : "text-dusk hover:text-white"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, shown).map((c) => (
          <li key={c.slug}>
            <CommunityCard chat={c} />
          </li>
        ))}
      </ul>

      {shown < list.length && (
        <button type="button" onClick={() => setShown((n) => n + PER_PAGE)} className="mx-auto min-h-12 rounded-2xl bg-white/10 px-8 font-semibold hover:bg-white/20">
          {t("Aur dikhao", "Show more", "और दिखाओ")} ({list.length - shown})
        </button>
      )}
    </section>
  );
}
