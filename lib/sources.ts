// Topics kahan se aate hain:
//  1. Wikipedia "On this day": aaj ki tareekh pe itihaas mein kya hua
//  2. Google Trends RSS: abhi log Google pe kya search kar rahe hain (+ unki news)
import "server-only";
import { SYLLABUS } from "./syllabus";

export type Topic = {
  key: string; // database mein duplicate rokne ke liye
  kind: "history" | "trending";
  title: string;
  context: string; // AI ko sirf yahi sach diya jaata hai, isi pe chat banega
  sourceName: string;
  sourceUrl: string;
};

const USER_AGENT = `ChatItihaas/1.0 (${process.env.CONTACT_EMAIL ?? "contact@example.com"})`;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// ---------- 1. Wikipedia: On this day ----------

type WikiEvent = {
  text: string;
  year: number;
  pages?: { titles?: { normalized?: string }; extract?: string; content_urls?: { desktop?: { page?: string } } }[];
};

export function parseWikiOnThisDay(json: { selected?: WikiEvent[]; events?: WikiEvent[] }, mm: string, dd: string): Topic[] {
  const events = [...(json.selected ?? []), ...(json.events ?? [])];
  const seen = new Set<string>();
  const topics: Topic[] = [];
  for (const e of events) {
    const key = `otd-${mm}-${dd}-${e.year}-${slugify(e.text).slice(0, 30)}`;
    if (seen.has(key) || !e.text) continue;
    seen.add(key);
    const page = e.pages?.[0];
    topics.push({
      key,
      kind: "history",
      title: `${e.year}: ${e.text}`,
      context: [`Date: ${dd}-${mm}-${e.year}`, e.text, page?.extract ?? ""].filter(Boolean).join("\n"),
      sourceName: "Wikipedia",
      sourceUrl: page?.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${mm}_${dd}`,
    });
  }
  return topics;
}

export async function getHistoryTopics(date: { mm: string; dd: string }): Promise<Topic[]> {
  const urls = [
    `https://en.wikipedia.org/api/rest_v1/feed/onthisday/all/${date.mm}/${date.dd}`,
    `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/${date.mm}/${date.dd}`,
  ];
  for (const u of urls) {
    try {
      const res = await fetch(u, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      });
      if (res.ok) return parseWikiOnThisDay(await res.json(), date.mm, date.dd);
      console.warn(`[factory] Wikipedia ${res.status} from ${u}`);
    } catch (err) {
      console.warn(`[factory] Wikipedia fetch fail (${u}):`, err instanceof Error ? err.message : err);
    }
  }
  throw new Error("Wikipedia se topics nahi mile");
}

// ---------- 2. Google Trends RSS ----------

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/<[^>]+>/g, "")
    .trim();
}

function tag(xml: string, name: string) {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : "";
}

export function parseTrendsRss(xml: string, dayKey: string): Topic[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  return items
    .map((item) => {
      const title = tag(item, "title");
      const news = (item.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/g) ?? []).map((n) => ({
        title: tag(n, "ht:news_item_title"),
        snippet: tag(n, "ht:news_item_snippet"),
        url: tag(n, "ht:news_item_url"),
        source: tag(n, "ht:news_item_source"),
      }));
      const traffic = tag(item, "ht:approx_traffic");
      return {
        key: `trend-${dayKey}-${slugify(title)}`,
        kind: "trending" as const,
        title,
        context: [
          `Trending search: ${title} (${traffic || "?"} searches)`,
          ...news.map((n) => `- ${n.title}${n.snippet ? `: ${n.snippet}` : ""} (${n.source})`),
        ].join("\n"),
        sourceName: news[0]?.source || "Google Trends",
        sourceUrl: news[0]?.url || `https://trends.google.com/trends/explore?q=${encodeURIComponent(title)}`,
      };
    })
    .filter((t) => t.title);
}

// Google News RSS: "Headline - Source" wale items
export function parseNewsRss(xml: string, dayKey: string, section: string): Topic[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  return items
    .map((item) => {
      const full = tag(item, "title");
      const source = decode(item.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "");
      const title = source && full.endsWith(` - ${source}`) ? full.slice(0, -(source.length + 3)) : full;
      return {
        key: `trend-${dayKey}-${slugify(title)}`,
        kind: "trending" as const,
        title,
        context: [`Aaj ki khabar (${section}): ${title}`, source ? `Source: ${source}` : ""].filter(Boolean).join("\n"),
        sourceName: source || "Google News",
        sourceUrl: tag(item, "link") || "https://news.google.com",
      };
    })
    .filter((t) => t.title.length > 8);
}

async function fetchText(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

// Trending = Google Trends (log kya search kar rahe hain) + Google News ke halke-phulke sections
const NEWS_SECTIONS = ["SPORTS", "ENTERTAINMENT", "TECHNOLOGY", "SCIENCE"];

export async function getTrendingTopics(dayKey: string): Promise<Topic[]> {
  const geo = process.env.TRENDS_GEO ?? "IN";
  const lang = `hl=en-${geo}&gl=${geo}&ceid=${geo}:en`;
  const jobs = [
    fetchText(`https://trends.google.com/trending/rss?geo=${geo}`).then((x) => parseTrendsRss(x, dayKey)),
    ...NEWS_SECTIONS.map((sec) =>
      fetchText(`https://news.google.com/rss/headlines/section/topic/${sec}?${lang}`).then((x) => parseNewsRss(x, dayKey, sec.toLowerCase()).slice(0, 12)),
    ),
  ];
  // Ek source fail ho toh baaki se kaam chalao
  const results = await Promise.allSettled(jobs);
  const all = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  if (all.length === 0) throw new Error("Trending topics nahi mile (Google Trends + News dono fail)");
  const seen = new Set<string>();
  return all.filter((t) => !seen.has(t.key) && seen.add(t.key));
}

// ---------------- 📖 Exam mode: syllabus ke topics + Wikipedia ka saar ----------------

export async function getExamTopics(skip: Set<string>, count: number): Promise<Topic[]> {
  const todo = SYLLABUS.filter((t) => !skip.has(`exam:${t.id}`)).slice(0, count * 2);
  const got = await Promise.allSettled(
    todo.map(async (t) => {
      const j = JSON.parse(await fetchText(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.wiki)}`));
      const extract = String(j.extract ?? "").slice(0, 1500);
      if (extract.length < 80) throw new Error("chhota summary");
      return {
        key: `exam:${t.id}`,
        kind: "history" as const,
        title: `${t.board} ${t.subject}: ${t.title}`,
        context: extract,
        sourceName: "Wikipedia",
        sourceUrl: String(j.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${t.wiki}`),
      };
    }),
  );
  return got.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])).slice(0, count);
}
