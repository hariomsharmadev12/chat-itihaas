"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Chat } from "@/lib/chats";
import ChatLine, { FactCard, TypingBubble } from "./ChatLine";
import { useChatInLang } from "./useChatLang";
import { pick } from "./lang";
import VideoButton from "./VideoButton";
import WhichCharacter from "./WhichCharacter";
import { LAST_KEY } from "./ContinueCard";
import { markSeen } from "./Seen";
import ShareButtons from "./ShareButtons";

// Chat ko WhatsApp ki tarah ek-ek message karke chalata hai
export default function ChatPlayer({ chat: raw, next }: { chat: Chat; next: { slug: string; group: string } }) {
  const { chat, translating, lang } = useChatInLang(raw);
  const t = (hi: string, en: string, hd?: string) => pick(lang, hi, en, hd);
  const total = chat.lines.length;
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState<string | null>(null);
  const [reaction, setReaction] = useState<"haha" | "wow" | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const done = shown >= total;

  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const line = chat.lines[shown];
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (reduce) {
      timers.push(setTimeout(() => setShown(total), 0));
    } else if (line.kind === "msg") {
      // pehle "typing..." dikhao, phir message
      const typeTime = Math.min(1600, 450 + line.text.length * 22);
      timers.push(setTimeout(() => setTyping(line.from), 250));
      timers.push(
        setTimeout(() => {
          setTyping(null);
          setShown((s) => s + 1);
        }, 250 + typeTime),
      );
    } else {
      timers.push(setTimeout(() => setShown((s) => s + 1), line.kind === "typing" ? 1100 : 750));
    }
    return () => timers.forEach(clearTimeout);
  }, [shown, done, total, chat.lines]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [shown, typing]);

  // Chat khola = "Padh liya" (naye chats ke NEW tag ke liye)
  useEffect(() => {
    markSeen(chat.slug);
  }, [chat.slug]);

  // "Jahan chhoda tha" ke liye yaad rakho (sirf is browser mein)
  useEffect(() => {
    if (shown === 0) return;
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify({ slug: chat.slug, group: chat.group, shown, total }));
    } catch {
      // private mode mein storage nahi chalta, koi baat nahi
    }
  }, [shown, total, chat.slug, chat.group]);

  function skip() {
    setTyping(null);
    setShown(total);
  }

  return (
    <>
      <div className="flex flex-1 flex-col gap-2 bg-chatbg px-3.5 pt-4 pb-6 text-ink">
        <div className="self-center rounded-full bg-line px-3 py-1 text-xs text-[#3a4664]">
          {t(`${chat.members[0].name} ne group banaya`, `${chat.members[0].name} created the group`, `${chat.members[0].name} ने ग्रुप बनाया`)} · {chat.era}
        </div>
        {translating && <div className="self-center rounded-full bg-ink px-3 py-1 text-xs text-white">🌐 {t("Translate ho raha hai…", "Translating to English…", "हिंदी में बदल रहे हैं…")}</div>}

        {chat.lines.slice(0, shown).map((line, i) => (
          <ChatLine key={i} chat={chat} line={line} animate />
        ))}
        {typing && <TypingBubble chat={chat} from={typing} />}

        {done && (
          <div className="mt-3 flex flex-col gap-3">
            <FactCard chat={chat} />

            <div className="flex gap-2" role="group" aria-label={t("Reaction do", "React")}>
              {(
                [
                  ["haha", "😂 Haha"],
                  ["wow", "🤯 Wow"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={reaction === key}
                  onClick={() => setReaction(reaction === key ? null : key)}
                  className={`min-h-12 flex-1 rounded-2xl border-2 font-semibold transition active:scale-[0.97] ${
                    reaction === key ? "border-saffron bg-saffron-soft" : "border-line bg-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <WhichCharacter chat={chat} />
            <ShareButtons title={chat.group} text={chat.hook} path={`/chat/${chat.slug}`} />
            <VideoButton chat={chat} className="min-h-12 rounded-2xl bg-ink px-4 font-semibold text-white active:scale-[0.98]" />

            <Link
              href={`/chat/${next.slug}`}
              className="flex min-h-14 items-center justify-between rounded-2xl bg-saffron px-5 font-semibold text-ink active:scale-[0.98]"
            >
              <span className="flex flex-col">
                <span className="text-xs font-medium">{t("Agla chat", "Next chat")}</span>
                <span>{next.group}</span>
              </span>
              <span aria-hidden className="text-xl">→</span>
            </Link>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {!done && (
        <div className="sticky bottom-0 flex justify-center bg-gradient-to-t from-chatbg pt-2 pb-[max(env(safe-area-inset-bottom),14px)]">
          <button
            type="button"
            onClick={skip}
            className="min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white shadow-lg"
          >
            {t("Sab ek saath dikhao ⏩", "Show all at once ⏩")}
          </button>
        </div>
      )}
    </>
  );
}
