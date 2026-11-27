import type { Chat, Line } from "@/lib/chats";
import { memberOf } from "@/lib/chats";
import { L } from "./lang";

// Ek line render karta hai: message, system message, typing ya time-jump
export default function ChatLine({ chat, line, animate = false }: { chat: Chat; line: Line; animate?: boolean }) {
  const pop = animate ? "pop-in" : "";

  if (line.kind === "system") {
    return (
      <div className={`self-center rounded-full bg-line px-3 py-1 text-center text-xs text-[#3a4664] ${pop}`}>
        {line.text}
      </div>
    );
  }

  if (line.kind === "time") {
    return (
      <div className={`flex items-center gap-2 self-stretch py-1 text-xs font-semibold text-muted ${pop}`}>
        <span className="h-px flex-1 bg-line" />
        {line.text}
        <span className="h-px flex-1 bg-line" />
      </div>
    );
  }

  const m = memberOf(chat, line.from);

  if (line.kind === "typing") {
    return (
      <div className={`max-w-[80%] self-start rounded-2xl rounded-tl-md bg-white px-3 py-2 text-ink shadow-sm ${pop}`}>
        <span className="block text-[13px] font-semibold" style={{ color: m.color }}>
          {m.name}
        </span>
        <span className="text-[15px] italic text-muted"><L hi="typing…" en="typing…" /></span>
      </div>
    );
  }

  return (
    <div className={`max-w-[80%] self-start rounded-2xl rounded-tl-md bg-white px-3 pt-2 pb-2 text-ink shadow-sm ${pop}`}>
      <span className="block text-[13px] font-semibold" style={{ color: m.color }}>
        {m.name}
      </span>
      <span className="text-[15px] leading-snug">{line.text}</span>
    </div>
  );
}

export function TypingBubble({ chat, from }: { chat: Chat; from: string }) {
  const m = memberOf(chat, from);
  return (
    <div className="pop-in flex items-center gap-2 self-start rounded-2xl rounded-tl-md bg-white px-3 py-2.5 shadow-sm" aria-label={`${m.name} typing`}>
      <span className="text-[13px] font-semibold" style={{ color: m.color }}>
        {m.name}
      </span>
      <span className="flex gap-1" aria-hidden>
        <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
        <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
        <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
      </span>
    </div>
  );
}

// Asli Fact (AI/seed chats) ya "Creator ka note" (users ke chats). Note khaali ho toh kuch nahi.
export function FactCard({ chat }: { chat: Chat }) {
  if (!chat.fact.text) return null;
  const byUser = Boolean(chat.author);
  return (
    <div className={`pop-in rounded-2xl border-2 bg-white p-4 text-ink ${byUser ? "border-line" : "border-saffron"}`}>
      <p className="text-xs font-semibold tracking-wide text-[#8a5300]">
        {byUser ? <L hi={`📝 @${chat.author} KA NOTE`} en={`📝 NOTE BY @${chat.author}`} hd={`📝 @${chat.author} का नोट`} /> : <L hi="✅ ASLI FACT" en="✅ REAL FACT" />}
      </p>
      <p className="mt-1.5 text-[15px] leading-relaxed">{chat.fact.text}</p>
      {chat.fact.url && (
        <p className="mt-2 text-xs text-muted">
          <L hi="Source" en="Source" />:{" "}
          <a href={chat.fact.url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">
            {chat.fact.source || "link"}
          </a>
        </p>
      )}
    </div>
  );
}

export function Avatar({ label, color, size = 42 }: { label: string; color: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white"
      style={{ background: color, width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden
    >
      {label}
    </span>
  );
}
