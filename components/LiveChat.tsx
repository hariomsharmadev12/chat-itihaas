"use client";

import type { Chat } from "@/lib/chats";
import ChatLine, { Avatar, TypingBubble } from "./ChatLine";
import { L } from "./lang";
import { useChatInLang } from "./useChatLang";

// Home ke fact wali slide: English chuni ho toh fact + chat AI se translate hokar dikhe

export function LiveFact({ chat }: { chat: Chat }) {
  const { chat: c } = useChatInLang(chat);
  return <>{c.fact.text}</>;
}

export function LiveCard({ chat }: { chat: Chat }) {
  const { chat: c } = useChatInLang(chat);
  return <ChatCard chat={c} />;
}

// Chat ka chhota card (fact slide pe)
function ChatCard({ chat }: { chat: Chat }) {
  const preview = chat.lines.filter((l) => l.kind !== "time").slice(0, 3);
  const next = chat.lines.slice(3).find((l) => l.kind === "msg");
  return (
    <span className="block overflow-hidden rounded-[22px] border-[1.5px] border-[#ffbe5a]/75 bg-[#1c121e]/80 shadow-[0_0_40px_rgb(255_150_40/0.45),0_30px_50px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl">
      <span className="flex items-center gap-2.5 border-b border-white/10 px-3.5 py-3">
        <Avatar label={chat.members[0].short} color={chat.cover} size={38} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14.5px] font-semibold">{chat.group}</span>
          <span className="block truncate text-xs text-[#7ee2a0]">● {chat.members.slice(0, 2).map((m) => m.name).join(", ")} <L hi="online" en="online" /></span>
        </span>
      </span>
      <span className="flex flex-col gap-2 p-3.5 text-ink">
        {preview.map((line, i) => (
          <ChatLine key={i} chat={chat} line={line} />
        ))}
        {next?.kind === "msg" && <TypingBubble chat={chat} from={next.from} />}
      </span>
    </span>
  );
}

