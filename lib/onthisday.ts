// 📅 Aaj ke din: Wikipedia "On this day" se aaj ki tareekh ke itihaas ke kisse (India wale pehle)
import "server-only";
import { cacheLife } from "next/cache";
import { ask, parseJson } from "./ai";

export type OtdEvent = { year: number; text: string; hi?: string; hd?: string; url: string; ago?: number };
export type Otd = { label: string; labelHi: string; labelHd: string; events: OtdEvent[] };

const WIKI = process.env.WIKI_REST_BASE || "https://en.wikipedia.org/api/rest_v1";
const USER_AGENT = `ChatItihaas/1.0 (${process.env.CONTACT_EMAIL ?? "contact@example.com"})`;
const INDIA = /\b(India|Indian|Delhi|Mumbai|Bombay|Calcutta|Kolkata|Madras|Chennai|Bengal|Punjab|Mughal|Raj\b|Gandhi|Nehru|ISRO|Hindi|Sanskrit|Kashmir|Hyderabad|Bangalore|Bengaluru|Pakistan|Bangladesh|Sri Lanka|Nepal)/i;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_HD = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

type WikiEvent = {
  text: string;
  year: number;
  pages?: { content_urls?: { desktop?: { page?: string } } }[];
};

// Pure logic: 5 kisse chuno. India wale pehle, phir alag-alag sadiyon se (sab ek hi saal ke na hon).
export function pickEvents(list: WikiEvent[], max = 5): OtdEvent[] {
  const clean = list
    .filter((e) => e.text && Number.isFinite(e.year) && e.text.length < 320)
    .map<OtdEvent>((e) => ({
      year: e.year,
      text: e.text.replace(/\s+/g, " ").trim(),
      url: e.pages?.[0]?.content_urls?.desktop?.page ?? "",
    }));
  const india = clean.filter((e) => INDIA.test(e.text));
  const rest = clean.filter((e) => !INDIA.test(e.text));
  const out: OtdEvent[] = [];
  const centuries = new Set<number>();
  for (const e of [...india.slice(0, 2), ...rest]) {
    if (out.length >= max) break;
    const c = Math.floor(e.year / 100);
    if (centuries.has(c) && out.length < max - 1 && rest.length > max) continue;
    centuries.add(c);
    out.push(e);
  }
  for (const e of [...india, ...rest]) if (out.length < max && !out.includes(e)) out.push(e);
  return out.sort((a, b) => a.year - b.year);
}

// Ek din ka data: 1 din tak cache (date hi cache ki chaabi hai)
async function otdFor(mm: string, dd: string): Promise<OtdEvent[]> {
  "use cache";
  cacheLife("days");
  const res = await fetch(`${WIKI}/feed/onthisday/selected/${mm}/${dd}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);
  const json: { selected?: WikiEvent[] } = await res.json();
  const events = pickEvents(json.selected ?? []);
  if (!events.length) throw new Error("Wikipedia: koi kissa nahi");

  // Hinglish + हिंदी: AI se ek hi baar (fail ho toh English hi sahi)
  if (process.env.GROQ_API_KEY) {
    try {
      const out = parseJson<{ hi?: string[]; hd?: string[] }>(
        await ask({
          system:
            'Translate each English history line. "hi" = casual Hinglish in Roman script (like Indian students text), "hd" = simple Hindi in Devanagari. Keep names, numbers and facts exactly. Reply JSON only: {"hi":[...],"hd":[...]} with the same order and count.',
          user: JSON.stringify(events.map((e) => e.text)),
          model: process.env.CHECKER_MODEL || undefined,
          temperature: 0.3,
          json: true,
        }),
      );
      events.forEach((e, i) => {
        if (typeof out.hi?.[i] === "string") e.hi = out.hi[i].slice(0, 400);
        if (typeof out.hd?.[i] === "string") e.hd = out.hd[i].slice(0, 400);
      });
    } catch (err) {
      console.warn("[otd] translate fail:", err instanceof Error ? err.message : err);
    }
  }
  return events;
}

// Aaj (India time) ke kisse. Har ghante check, raat 12 ke baad naya din.
export async function getOnThisDay(): Promise<Otd> {
  "use cache";
  cacheLife("hours");
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date())
    .split("-");
  const mi = Number(m) - 1;
  const base = { label: `${Number(d)} ${MONTHS[mi]}`, labelHi: `${Number(d)} ${MONTHS[mi]}`, labelHd: `${Number(d)} ${MONTHS_HD[mi]}` };
  try {
    const events = (await otdFor(m, d)).map((e) => ({ ...e, ago: Number(y) - e.year }));
    return { ...base, events };
  } catch (err) {
    console.warn("[otd]", err instanceof Error ? err.message : err);
    return { ...base, events: [] };
  }
}
