"use client";

import { useState } from "react";
import { pick, useLang } from "./lang";

// Aaj ka fact share karo (phone pe share menu, laptop pe copy)
export default function ShareFact({ text, textEn, textHd, path }: { text: string; textEn?: string; textHd?: string; path: string }) {
  const [done, setDone] = useState(false);
  const lang = useLang();
  async function share() {
    const url = new URL(path, location.origin).toString();
    const msg =
      lang === "en"
        ? `📜 Today's real fact: ${textEn || text}\n\nThe funny chat 😂 👉 ${url}`
        : lang === "hd"
          ? `📜 आज का असली तथ्य: ${textHd || text}\n\nइसकी मज़ेदार चैट 😂 👉 ${url}`
          : `📜 Aaj ka Asli Fact: ${text}\n\nIska funny chat 😂 👉 ${url}`;
    try {
      if (navigator.share) await navigator.share({ title: "Chat Itihaas", text: msg });
      else {
        await navigator.clipboard.writeText(msg);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }
    } catch {
      // band kar diya
    }
  }
  return (
    <button
      type="button"
      onClick={share}
      className="flex min-h-13 items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3 font-semibold backdrop-blur transition hover:bg-white/15"
    >
      {done ? pick(lang, "Copy ho gaya ✅", "Copied ✅", "कॉपी हो गया ✅") : pick(lang, "Fact share karo 📤", "Share fact 📤", "तथ्य शेयर करो 📤")}
    </button>
  );
}
