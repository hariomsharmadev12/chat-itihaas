"use client";

// 🌐 Bhasha: English (default) / Hinglish / हिंदी. Pasand browser mein yaad rehti hai (localStorage).
// Server pe English banta hai, doosri bhasha chuni ho toh browser mein turant badal jaata hai.
import type { ReactNode } from "react";
import { useCallback, useEffect } from "react";
import { catText, dateText, eraText, pickText, translateMsg, type Lang } from "@/lib/i18n";
import { HD } from "@/lib/hd";
import { useLocal } from "./local";

export type { Lang }; // hi = Hinglish (Roman), hd = हिंदी (Devanagari)
export const LANG_KEY = "ci:lang";

export function useLang(): Lang {
  const [v] = useLocal(LANG_KEY, "en");
  return v === "hi" || v === "hd" ? v : "en";
}

// <L hi="Namaste" en="Hello" hd="नमस्ते" />: hd na ho toh lib/hd.ts dictionary, phir Hinglish
export function L({ hi, en, hd }: { hi: ReactNode; en: ReactNode; hd?: ReactNode }) {
  const lang = useLang();
  if (lang === "en") return <>{en}</>;
  if (lang === "hd") return <>{hd ?? (typeof en === "string" ? HD[en] : undefined) ?? (typeof hi === "string" ? HD[hi] : undefined) ?? hi}</>;
  return <>{hi}</>;
}

export const pick = pickText;

// t("Hinglish", "English", "हिंदी") wala chhota helper (client components ke liye)
export function useT() {
  const lang = useLang();
  return (hi: string, en: string, hd?: string) => pickText(lang, hi, en, hd);
}

// Server ya check se aaya message (Hinglish) -> chuni hui bhasha
export function useMsg() {
  const lang = useLang();
  return useCallback((msg: string) => translateMsg(msg, lang), [lang]);
}

// Category (History, Science...) aur tareekh ("26 Nov") har bhasha mein
export function Cat({ c }: { c: string }) {
  return <>{catText(c, useLang())}</>;
}
export function Era({ e }: { e: string }) {
  return <>{eraText(e, useLang())}</>;
}
export function D({ s }: { s: string }) {
  return <>{dateText(s, useLang())}</>;
}

const OPTIONS: [Lang, string][] = [
  ["en", "EN"],
  ["hi", "Hinglish"],
  ["hd", "हिंदी"],
];

export function LangToggle({ className = "" }: { className?: string }) {
  const [v, set] = useLocal(LANG_KEY, "en");
  const cur: Lang = v === "hi" || v === "hd" ? v : "en";
  useEffect(() => {
    document.documentElement.lang = cur === "en" ? "en" : cur === "hd" ? "hi" : "hi-Latn";
  }, [cur]);
  return (
    <div role="group" aria-label={pickText(cur, "Bhasha", "Language", "भाषा")} className={`flex rounded-full bg-night/80 p-0.5 text-xs font-bold ring-1 ring-white/15 backdrop-blur ${className}`}>
      {OPTIONS.map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={cur === key}
          onClick={() => set(key)}
          className={`min-h-8 rounded-full px-2.5 transition ${cur === key ? "bg-gold text-ink" : "text-dusk hover:text-white"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Phone ke liye chhota sa: ek pill jisme bhasha chuno
export function LangSelect({ className = "" }: { className?: string }) {
  const [v, set] = useLocal(LANG_KEY, "en");
  const cur: Lang = v === "hi" || v === "hd" ? v : "en";
  return (
    <label className={`relative flex h-9 items-center rounded-full bg-night/80 pr-2 pl-3 text-xs font-bold ring-1 ring-white/15 backdrop-blur ${className}`}>
      <span aria-hidden>🌐</span>
      <select
        value={cur}
        onChange={(e) => set(e.target.value)}
        aria-label={pickText(cur, "Bhasha", "Language", "भाषा")}
        className="appearance-none bg-transparent py-1 pr-3 pl-1 text-white outline-none"
      >
        <option value="en">EN</option>
        <option value="hi">Hinglish</option>
        <option value="hd">हिंदी</option>
      </select>
      <span aria-hidden className="pointer-events-none absolute right-2 text-[9px] text-dusk">
        ▼
      </span>
    </label>
  );
}
