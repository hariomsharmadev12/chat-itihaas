"use client";

import { useState } from "react";
import type { Chat } from "@/lib/chats";
import { Avatar } from "./ChatLine";
import { useT } from "./lang";
import { useLocal, writeLocal } from "./local";

const ME_SEED = "ci:seed";

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

// 🎭 "Main kaunsa character hoon?": har user ko har chat mein ek character milta hai (hamesha wahi)
export default function WhichCharacter({ chat }: { chat: Chat }) {
  const t = useT();
  const [seed] = useLocal(ME_SEED);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  // Sirf wahi characters jinhone kuch bola
  const speakers = chat.members.filter((m) => chat.lines.some((l) => l.kind === "msg" && l.from === m.name));
  if (speakers.length < 2) return null;

  function reveal() {
    if (!seed) writeLocal(ME_SEED, Math.random().toString(36).slice(2, 10));
    setOpen(true);
  }

  const me = speakers[hash(`${seed || "x"}:${chat.slug}`) % speakers.length];
  // Uski sabse "dhamakedaar" line: sabse lambi
  const line = chat.lines
    .filter((l): l is Extract<typeof l, { kind: "msg" }> => l.kind === "msg" && l.from === me.name)
    .sort((a, b) => b.text.length - a.text.length)[0];

  async function share() {
    const url = new URL(`/chat/${chat.slug}`, location.origin).toString();
    const msg = t(
      `🎭 "${chat.group}" mein main hoon: ${me.name}!\nMeri line: "${line?.text}"\n\nTum kaun ho? 👉 ${url}`,
      `🎭 In "${chat.group}" I'm ${me.name}!\nMy line: "${line?.text}"\n\nWho are you? 👉 ${url}`,
      `🎭 "${chat.group}" में मैं हूँ: ${me.name}!\nमेरी लाइन: "${line?.text}"\n\nतुम कौन हो? 👉 ${url}`,
    );
    try {
      if (navigator.share) await navigator.share({ text: msg });
      else {
        await navigator.clipboard.writeText(msg);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // band kar diya
    }
  }

  if (!open)
    return (
      <button type="button" onClick={reveal} className="min-h-12 rounded-2xl border-2 border-dashed border-[#8B3FA8]/50 bg-white px-4 font-semibold text-[#6b2a86] active:scale-[0.98]">
        🎭 {t("Main kaunsa character hoon?", "Which character am I?", "मैं कौन सा किरदार हूँ?")}
      </button>
    );

  return (
    <div className="pop-in flex flex-col items-center gap-2 rounded-2xl bg-gradient-to-br from-[#8B3FA8] to-[#C2412D] p-5 text-center text-white">
      <p className="text-sm font-semibold text-white/80">🎭 {t("Is chat mein tum ho…", "In this chat, you are…", "इस चैट में तुम हो…")}</p>
      <Avatar label={me.short} color={me.color} size={64} />
      <p className="font-display text-3xl font-extrabold">{me.name}!</p>
      {line && <p className="text-[15px] text-white/90">&ldquo;{line.text}&rdquo;</p>}
      <button type="button" onClick={share} className="mt-1 min-h-11 rounded-xl bg-white px-5 font-semibold text-ink">
        {copied ? t("Copy ho gaya ✅", "Copied ✅", "कॉपी हो गया ✅") : t("Dosto ko batao 📤", "Tell your friends 📤", "दोस्तों को बताओ 📤")}
      </button>
    </div>
  );
}
