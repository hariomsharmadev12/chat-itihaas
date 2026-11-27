"use client";

import { useEffect, useRef, useState } from "react";
import type { Chat } from "@/lib/chats";
import ChatLine, { FactCard } from "./ChatLine";
import { markSeen } from "./Seen";
import ShareButtons from "./ShareButtons";

// Swipe feed ka ek chat: poora chat yahin padho (andar scroll), aakhir mein Asli Fact.
// Jab chat screen pe aata hai, messages ek-ek karke "pop" hote hain.
export default function SwipeChat({ chat }: { chat: Chat }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const factRef = useRef<HTMLDivElement>(null);
  // plain = sab dikh raha (pehla chat), armed = chhupa hai (abhi screen pe nahi), live = animation chalu
  const [phase, setPhase] = useState<"plain" | "armed" | "live">("plain");

  useEffect(() => {
    const box = boxRef.current;
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (first) {
          first = false;
          // Jo chat pehle se screen pe hai, use waise hi rehne do (flash na ho)
          if (e.isIntersecting) io.disconnect();
          else setPhase("armed");
          return;
        }
        if (e.isIntersecting) {
          setPhase("live");
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  // Fact tak pahunch gaye = chat padh liya (home pe "✓ Padh liya" dikhega)
  useEffect(() => {
    const fact = factRef.current;
    if (!fact) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        markSeen(chat.slug);
        io.disconnect();
      }
    });
    io.observe(fact);
    return () => io.disconnect();
  }, [chat.slug]);

  return (
    <div
      ref={boxRef}
      className={`doodle-chat relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-3xl bg-chatbg p-3.5 text-ink shadow-2xl ring-1 ring-white/10 [scrollbar-width:thin] ${phase}`}
    >
      <div className="self-center rounded-full bg-line px-3 py-1 text-xs text-[#3a4664]">
        {chat.members[0].name} ne group banaya · {chat.era}
      </div>

      {chat.lines.map((line, i) => (
        <div key={i} className="swipe-line flex flex-col" style={{ "--i": Math.min(i, 16) } as React.CSSProperties}>
          <ChatLine chat={chat} line={line} />
        </div>
      ))}

      <div ref={factRef} className="swipe-line mt-2 flex flex-col gap-3" style={{ "--i": Math.min(chat.lines.length, 17) } as React.CSSProperties}>
        <FactCard chat={chat} />
        <ShareButtons title={chat.group} text={chat.hook} path={`/chat/${chat.slug}`} />
      </div>
    </div>
  );
}