import Link from "next/link";
import type { Chat } from "@/lib/chats";
import { Avatar } from "./ChatLine";
import { L } from "./lang";

// Chhota chat card: profile, leaderboard, challenge, saved pages ke liye
export default function MiniCard({ chat, rank, showAuthor = true }: { chat: Chat; rank?: number; showAuthor?: boolean }) {
  const first = chat.lines.find((l) => l.kind === "msg");
  return (
    <Link
      href={`/chat/${chat.slug}`}
      className="glass group flex gap-3 rounded-2xl bg-night/70 p-4 transition hover:-translate-y-0.5 hover:bg-white/10"
    >
      {rank !== undefined && <span className="w-7 shrink-0 pt-1 font-display text-xl font-extrabold text-gold tabular-nums">{rank}</span>}
      <Avatar label={chat.members[0]?.short ?? "??"} color={chat.cover} size={42} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-white">
          <L hi={chat.group} en={chat.en?.group ?? chat.group} hd={chat.hd?.group ?? chat.group} />
        </span>
        <span className="line-clamp-2 text-sm text-white/60">{first && "text" in first ? `${first.from}: ${first.text}` : chat.hook}</span>
        <span className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-dusk">
          {showAuthor && <span className="font-semibold text-gold">{chat.author ? `@${chat.author}` : "📜 Chat Itihaas"}</span>}
          <span>❤️ {chat.likes ?? 0}</span>
          {chat.challenge && <span>🎯 <L hi="Challenge" en="Challenge" /></span>}
          {chat.remixOf && <span>🔁 <L hi="Remix" en="Remix" /></span>}
        </span>
      </span>
    </Link>
  );
}
