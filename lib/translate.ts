// 🌐 Chat ko English mein badalna (Groq AI). Ek chat ek hi baar translate hota hai, phir database mein save.
import "server-only";
import { askJson } from "./ai";
import type { Chat, ChatEn } from "./chats";

const TARGET = {
  en: "natural, casual English",
  hd: "natural, casual Hindi written in Devanagari script (बोलचाल वाली हिंदी, जैसे दोस्त WhatsApp पर लिखते हैं; common English words like phone/group/WiFi can stay in Devanagari form)",
};

export async function translateChat(chat: Chat, lang: "en" | "hd" = "en"): Promise<ChatEn> {
  const texts = chat.lines.map((l) => ("text" in l ? l.text : ""));
  const res = await askJson<ChatEn>({
    temperature: 0.3,
    system: `You translate funny Hinglish (Hindi in Roman script) WhatsApp-style group chats into ${TARGET[lang]}.
Keep the jokes, roasts, slang energy and emojis. Keep names of people/characters/places as they are${lang === "hd" ? " (you may write them in Devanagari)" : ""}.
Keep it short like real chat messages. Do not add or remove lines. Empty strings stay empty.
Return ONLY JSON: {"group": "...", "hook": "...", "lines": ["...", ...same count and order...], "fact": "..."}`,
    user: JSON.stringify({ group: chat.group, hook: chat.hook, lines: texts, fact: chat.fact.text }),
  });
  const lines = Array.isArray(res.lines) ? res.lines.map((t) => String(t ?? "").slice(0, 320)) : [];
  if (lines.length !== texts.length) throw new Error("Translation mein lines ki ginti galat aayi");
  return {
    group: String(res.group || chat.group).slice(0, 80),
    hook: String(res.hook || chat.hook).slice(0, 160),
    lines: lines.map((t, i) => (texts[i] ? t || texts[i] : "")),
    fact: String(res.fact || "").slice(0, 500),
  };
}
