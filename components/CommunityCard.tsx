"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { LEVELS, localize, memberOf, type Chat } from "@/lib/chats";
import { agoText } from "@/lib/i18n";
import { L, useLang, useT, type Lang } from "./lang";

const noop = () => () => {};
// Time sirf browser mein (server pe "abhi ka time" nahi hota)
function TimeAgo({ iso, lang }: { iso?: string; lang: Lang }) {
  const text = useSyncExternalStore(noop, () => agoText(iso, lang, true), () => "");
  return text ? <>{text}</> : null;
}

// 👥 Logon ke chat ka card (Insta post jaisa): upar creator, beech mein chat, neeche likes/comments
export default function CommunityCard({ chat: raw }: { chat: Chat }) {
  const lang = useLang();
  const t = useT();
  const chat = lang === "hi" ? raw : localize(raw, lang);
  const msgs = chat.lines.filter((l) => l.kind === "msg").slice(0, 3);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-night/80 ring-1 lg:rounded-3xl ring-white/10 backdrop-blur-md">
      <header className="flex items-center gap-3 px-4 py-3">
        <Link
          href={`/u/${chat.author}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] p-[2px]"
        >
          <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-night text-sm font-bold" style={{ background: chat.authorLook?.color || "#d48a1e" }}>
            {chat.authorLook?.avatar || chat.author?.slice(0, 2).toUpperCase()}
          </span>
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/u/${chat.author}`} className="block truncate text-sm font-semibold hover:underline">
            @{chat.author} {chat.authorLevel && <span title={`${LEVELS[chat.authorLevel].label} creator`}>{LEVELS[chat.authorLevel].icon}</span>}
            {chat.coauthor && <span className="font-normal text-dusk"> × @{chat.coauthor}</span>}
          </Link>
          <p className="truncate text-xs text-dusk">
            <TimeAgo iso={chat.createdAt} lang={lang} />
            {chat.challenge ? <> · 🎯 <L hi="Challenge" en="Challenge" /></> : ""}
            {chat.remixOf ? <> · 🔁 <L hi="Remix" en="Remix" /></> : ""}
          </p>
        </div>
      </header>

      <Link href={`/chat/${chat.slug}`} className="doodle-chat flex flex-1 flex-col gap-1.5 bg-chatbg p-3 text-ink lg:gap-2 lg:p-3.5">
        <span className="self-center rounded-full bg-line px-3 py-0.5 text-xs font-semibold text-[#3a4664]">{chat.group}</span>
        {msgs.map((l, i) =>
          l.kind === "msg" ? (
            <span key={i} className={`max-w-[85%] self-start rounded-2xl rounded-tl-md bg-white px-3 py-1.5 shadow-sm lg:py-2 ${i === 2 ? "hidden lg:block" : ""}`}>
              <span className="block text-[11px] font-semibold lg:text-[12px]" style={{ color: memberOf(chat, l.from).color }}>
                {l.from}
              </span>
              <span className="line-clamp-2 text-[13px] leading-snug lg:text-[14px]">{l.text}</span>
            </span>
          ) : null,
        )}
        <span className="mt-auto self-center pt-1 text-xs font-semibold text-muted">{t("Aage padho 👀", "Read more 👀", "आगे पढ़ो 👀")}</span>
      </Link>

      <footer className="flex items-center gap-4 px-4 py-3 text-sm font-semibold">
        <span>❤️ {chat.likes ?? 0}</span>
        <Link href={`/chat/${chat.slug}#comments`} className="hover:text-gold">
          💬 {chat.comments ?? 0}
        </Link>
        <Link href={`/banao?remix=${chat.slug}`} className="hover:text-gold">
          🔁 <L hi="Remix" en="Remix" />
        </Link>
        <Link href={`/swipe?mode=log&c=${chat.slug}`} className="ml-auto text-gold hover:underline">
          ▶ <L hi="Reels" en="Reels" />
        </Link>
      </footer>
    </article>
  );
}
