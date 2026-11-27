// 🌐 Teen bhasha ka common code (server + browser dono ke liye)
//   hi = Hinglish (Roman), en = English, hd = हिंदी (Devanagari)
// Jahan hd nahi likha, wahan lib/hd.ts ki dictionary se हिंदी milti hai.
import { HD } from "./hd";
import { MSG, MSG_PATTERNS } from "./msgs";

export type Lang = "hi" | "en" | "hd";

export function pickText(lang: Lang, hi: string, en: string, hd?: string) {
  if (lang === "en") return en;
  if (lang === "hd") return hd ?? HD[en] ?? HD[hi] ?? hi;
  return hi;
}

// Server/check se aaya message (Hinglish) -> chuni hui bhasha
export function translateMsg(msg: string, lang: Lang): string {
  if (!msg || lang === "hi") return msg;
  const hit = MSG[msg];
  if (hit) return lang === "en" ? hit[0] : hit[1];
  for (const [re, en, hd] of MSG_PATTERNS) {
    const m = msg.match(re);
    if (m) return (lang === "en" ? en : hd)(...m.slice(1));
  }
  return lang === "hd" ? (HD[msg] ?? msg) : msg;
}

// Category ka naam
export function catText(cat: string, lang: Lang) {
  return lang === "hd" ? (HD[cat] ?? cat) : cat;
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_HD = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

// "27 November" / "26 Nov" -> "27 नवंबर" (hd mein)
export function dateText(s: string, lang: Lang) {
  if (lang !== "hd") return s;
  return s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => {
    const i = MONTHS_FULL.indexOf(m);
    return MONTHS_HD[i >= 0 ? i : MONTHS_EN.indexOf(m)];
  });
}

// Kitni der pehle: long = "2 ghante pehle", short = "2h"
export function agoText(iso: string | undefined, lang: Lang, long = false, now = Date.now()) {
  if (!iso) return "";
  const m = Math.max(1, Math.round((now - Date.parse(iso)) / 60_000));
  const [n, u] = m < 60 ? [m, 0] : m < 1440 ? [Math.round(m / 60), 1] : [Math.round(m / 1440), 2];
  if (!long) return lang === "hd" ? `${n} ${["मि", "घं", "दि"][u]}` : `${n}${["m", "h", "d"][u]}`;
  if (lang === "en") return `${n}${[" min", "h", "d"][u]} ago`;
  if (lang === "hd") return `${n} ${["मिनट", "घंटे", "दिन"][u]} पहले`;
  return `${n} ${["min", "ghante", "din"][u]} pehle`;
}

// Chat ka daur: "Aaj" -> "Today" / "आज", baaki saal waise hi
export function eraText(era: string, lang: Lang) {
  if (/^aaj$/i.test(era.trim())) return lang === "en" ? "Today" : lang === "hd" ? "आज" : "Aaj";
  return era;
}
