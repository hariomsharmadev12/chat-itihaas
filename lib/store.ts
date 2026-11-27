// Website yahan se chats leti hai: database (AI ke chats) + seed (haath se likhe)
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { challengeFor } from "./challenges";
import { LEVELS, levelFor, seedChats, type Category, type Chat } from "./chats";
import { episodesOf, SERIES, yearOf } from "./series";
import { SYLLABUS } from "./syllabus";
import { fetchCreator, fetchCreatorLooks, fetchFollows, fetchPublishedChats, fetchStats, fetchTranslations, fetchTranslationsHd } from "./db";

export const CHATS_TAG = "chats";

export async function getAllChats(): Promise<Chat[]> {
  "use cache";
  cacheLife("minutes"); // har ~1 minute mein database se taaza data
  cacheTag(CHATS_TAG); // factory naya chat daalegi toh ye tag refresh hoga

  let fromDb: Chat[] = [];
  let stats = new Map<string, { likes: number; comments: number }>();
  let english = new Map<string, NonNullable<Chat["en"]>>();
  let hindi = new Map<string, NonNullable<Chat["en"]>>();
  try {
    const [rows, st, looks, tr, hd] = await Promise.all([fetchPublishedChats(), fetchStats(), fetchCreatorLooks(), fetchTranslations(), fetchTranslationsHd()]);
    stats = st;
    english = tr;
    hindi = hd;
    fromDb = rows.map((r) => ({
      ...r.data,
      ...(r.data.author && looks.has(r.data.author) ? { authorLook: looks.get(r.data.author) } : {}),
      slug: r.slug,
      trending: r.kind === "trending",
      aiMade: r.kind !== "user",
      createdAt: r.publish_at ?? r.created_at, // scheduled chat ka time = jab live hua
    }));
  } catch (err) {
    // Database na mile toh bhi site chalti rahe, seed chats dikhte rahenge
    console.error("[store] database se chats nahi aaye:", err);
  }
  const seen = new Set(fromDb.map((c) => c.slug));
  const all = [...fromDb, ...seedChats.filter((c) => !seen.has(c.slug))].map((c) => ({
    ...c,
    likes: stats.get(c.slug)?.likes ?? 0,
    comments: stats.get(c.slug)?.comments ?? 0,
    ...(english.has(c.slug) ? { en: english.get(c.slug) } : {}),
    ...(hindi.has(c.slug) ? { hd: hindi.get(c.slug) } : {}),
  }));
  // 🥇 Creator level (uske saare chats ke likes se)
  const byAuthor = new Map<string, number>();
  for (const c of all) if (c.author) byAuthor.set(c.author, (byAuthor.get(c.author) ?? 0) + (c.likes ?? 0));
  return all.map((c) => (c.author ? { ...c, authorLevel: levelFor(byAuthor.get(c.author) ?? 0) } : c));
}

// ---------------- Swipe feed: logon ke chats aur AI ke chats, mix karke ----------------

// Naye + zyada likes wale upar. Naya chat ~3 din tak boost paata hai.
// 🥇 Gold / 🥈 Silver creators ke chats thoda upar
const LEVEL_BOOST = { gold: 12, silver: 5, bronze: 1 } as const;
function score(c: Chat, now: number) {
  const ageDays = c.createdAt ? Math.max(0, (now - Date.parse(c.createdAt)) / 86_400_000) : 30;
  return (c.likes ?? 0) + 20 * 0.5 ** ageDays + (c.authorLevel ? LEVEL_BOOST[c.authorLevel] : 0);
}

// Pure logic: ek user ka chat, ek AI ka, ek user ka... (jo khatam ho jaaye, doosre se bharo)
export function mixFeed(all: Chat[], now: number) {
  const users = all.filter((c) => c.author).sort((a, b) => score(b, now) - score(a, now));
  const ai = all.filter((c) => !c.author);
  const out: Chat[] = [];
  for (let i = 0; i < Math.max(users.length, ai.length); i++) {
    if (users[i]) out.push(users[i]);
    if (ai[i]) out.push(ai[i]);
  }
  return out;
}

export async function getFeed() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  return mixFeed(await getAllChats(), Date.now());
}

// ---------------- Creator profile + leaderboard + challenge ----------------

export async function getCreatorChats(name: string) {
  return (await getAllChats()).filter((c) => c.author === name || c.coauthor === name);
}

export type TopCreator = { name: string; likes: number; chats: number; best: Chat };

// Pure logic: pichhle 7 din ke chats se top creators aur top chats
export function weeklyTop(all: Chat[], now: number) {
  const week = all.filter((c) => c.author && c.createdAt && now - Date.parse(c.createdAt) < 7 * 86_400_000);
  const byName = new Map<string, TopCreator>();
  for (const c of week) {
    const t = byName.get(c.author!) ?? { name: c.author!, likes: 0, chats: 0, best: c };
    t.likes += c.likes ?? 0;
    t.chats += 1;
    if ((c.likes ?? 0) > (t.best.likes ?? 0)) t.best = c;
    byName.set(c.author!, t);
  }
  const creators = [...byName.values()].sort((a, b) => b.likes - a.likes || b.chats - a.chats).slice(0, 20);
  const chats = [...week].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0)).slice(0, 10);
  return { creators, chats };
}

export async function getWeeklyTop() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  return weeklyTop(await getAllChats(), Date.now());
}

// Aaj ka challenge + uski entries (zyada likes pehle) + kal ka winner
export async function getChallengeData() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  const all = await getAllChats();
  const now = new Date();
  const today = istDate(now);
  const yesterday = istDate(new Date(now.getTime() - 86_400_000));
  const entries = (day: string) =>
    all.filter((c) => c.author && c.challenge === day).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0));
  return {
    today: challengeFor(today),
    entries: entries(today),
    yesterday: challengeFor(yesterday),
    winner: entries(yesterday)[0] ?? null,
  };
}

export async function getChatBySlug(slug: string) {
  return (await getAllChats()).find((c) => c.slug === slug);
}

export async function getNextChat(slug: string) {
  const all = await getAllChats();
  const i = all.findIndex((c) => c.slug === slug);
  return all[(i + 1) % all.length];
}

// Trending section: naye trending pehle (database), phir seed wale
export async function getTrendingChats(limit = 8) {
  return (await getAllChats()).filter((c) => c.trending).slice(0, limit);
}

// India ki tareekh, jaise "2026-11-26"
function istDate(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

// Pure logic (test karne mein aasaan): kis din kaunsa chat "special" hoga
export function pickFeatured(all: Chat[], now: Date) {
  const today = istDate(now);
  // 1. Aaj AI factory ne itihaas wala chat banaya? Toh wahi
  const freshToday = all.find((c) => c.aiMade && !c.trending && c.createdAt && istDate(new Date(c.createdAt)) === today);
  if (freshToday) return freshToday;
  // 2. Nahi toh saare chats mein se tareekh ke hisaab se roz ek naya
  const pool = all.filter((c) => !c.trending && !c.author && c.fact.text);
  const dayNumber = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86_400_000);
  return pool[dayNumber % pool.length] ?? all[0];
}

// "Aaj ka special" + "Aaj ka Asli Fact": har din badalta hai
export async function getFeaturedChat() {
  "use cache";
  cacheLife("hours"); // har ghante check, toh raat 12 baje ke baad 1 ghante mein naya din
  cacheTag(CHATS_TAG);
  return pickFeatured(await getAllChats(), new Date());
}

// ---------------- "Aaj ke naye chats" section ----------------
export type NewSection = { chats: Chat[]; isToday: boolean; dayLabel: string };

// Pure logic: aaj (India time) AI ne kaunse chats banaye?
// Aaj koi nahi aaya toh pichhle din ke naye chats dikhao (bina Popular se hataye).
export function splitNew(all: Chat[], now: Date): { section: NewSection | null; popular: Chat[] } {
  const today = istDate(now);
  const dated = all.filter((c) => c.aiMade && c.createdAt);
  const dayOf = (c: Chat) => istDate(new Date(c.createdAt!));

  const todays = dated.filter((c) => dayOf(c) === today);
  if (todays.length) {
    const fresh = new Set(todays.map((c) => c.slug));
    // Aaj ke chats sirf "naye" section mein; raat 12 ke baad apne aap Popular mein
    return { section: { chats: todays, isToday: true, dayLabel: "Aaj" }, popular: all.filter((c) => !fresh.has(c.slug)) };
  }

  const lastDay = dated.map(dayOf).sort().at(-1);
  if (!lastDay) return { section: null, popular: all };
  const label = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${lastDay}T12:00:00Z`));
  return { section: { chats: dated.filter((c) => dayOf(c) === lastDay), isToday: false, dayLabel: label }, popular: all };
}

export async function getHomeSections() {
  "use cache";
  cacheLife("minutes"); // factory chalte hi 1-2 minute mein naye chats dikhein
  cacheTag(CHATS_TAG);
  return splitNew(await getAllChats(), new Date());
}

// "subah 6:02" jaisa time
export function istTime(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso));
}

// ---------------- Insta jaisa profile ----------------

export type Badge = { icon: string; label: string };

// Pure logic: creator ke badges (chats aur likes se)
export function badgesFor(name: string, all: Chat[], now: Date, joined?: string): Badge[] {
  const mine = all.filter((c) => c.author === name);
  const likes = mine.reduce((n, c) => n + (c.likes ?? 0), 0);
  const today = istDate(now);
  const out: Badge[] = [];

  // Kitne din challenge jeeta (sirf beete hue din)
  const days = new Set(all.filter((c) => c.author && c.challenge && c.challenge < today).map((c) => c.challenge!));
  let wins = 0;
  for (const d of days) {
    const top = all.filter((c) => c.author && c.challenge === d).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))[0];
    if (top?.author === name && (top.likes ?? 0) > 0) wins++;
  }
  if (wins) out.push({ icon: "👑", label: wins > 1 ? `${wins}x Challenge winner` : "Challenge winner" });
  if (likes >= 100) out.push({ icon: "🔥", label: "100+ likes" });
  else if (likes >= 25) out.push({ icon: "✨", label: "Rising star" });
  if (mine.length >= 10) out.push({ icon: "✍️", label: "10+ chats" });
  const mySlugs = new Set(mine.map((c) => c.slug));
  const remixed = all.filter((c) => c.remixOf && mySlugs.has(c.remixOf.slug) && c.author !== name).length;
  if (remixed) out.push({ icon: "🔁", label: `${remixed} remix hue` });
  if (joined && now.getTime() - Date.parse(joined) < 7 * 86_400_000) out.push({ icon: "🌱", label: "Naya creator" });
  return out;
}

export type Profile = {
  name: string;
  bio: string;
  avatar: string;
  color: string;
  chats: Chat[];
  likes: number;
  followers: string[];
  following: string[];
  badges: Badge[];
};

export function profileTag(name: string) {
  return `creator:${name}`;
}

export async function getCreatorProfile(name: string): Promise<Profile | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG, profileTag(name));
  const [row, all, follows] = await Promise.all([fetchCreator(name), getAllChats(), fetchFollows(name)]);
  const chats = all.filter((c) => c.author === name || c.coauthor === name);
  if (!row && !chats.length) return null;
  return {
    name,
    bio: row?.bio ?? "",
    avatar: row?.avatar ?? "",
    color: row?.color || "#d48a1e",
    chats,
    likes: chats.reduce((n, c) => n + (c.likes ?? 0), 0),
    ...follows,
    badges: withLevel(badgesFor(name, all, new Date(), row?.created_at), chats.reduce((n, c) => n + (c.likes ?? 0), 0), follows.followers.length),
  };
}

// ================= Do hisse: 📜 Facts (AI + humare) aur 👥 Logon ke chats =================

export const isFact = (c: Chat) => !c.author;

// Facts section: aaj ke naye AI chats alag, baaki list mein
export async function getFactsSections() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  return splitNew((await getAllChats()).filter(isFact), new Date());
}

export type Story = { name: string; look?: { avatar: string; color: string }; slug: string; count: number };

// Pure logic: logon ke chats -> trending, naye, aur "stories" (pichhle 24 ghante mein post karne wale)
export function communityOf(all: Chat[], now: number) {
  const user = all.filter((c) => c.author);
  const hot = (c: Chat) => score(c, now) + 2 * (c.comments ?? 0);
  const trending = [...user].sort((a, b) => hot(b) - hot(a));
  const fresh = [...user].sort((a, b) => Date.parse(b.createdAt ?? "0") - Date.parse(a.createdAt ?? "0"));
  const stories = new Map<string, Story>();
  for (const c of fresh) {
    if (!c.createdAt || now - Date.parse(c.createdAt) > 86_400_000) break;
    const s = stories.get(c.author!);
    if (s) s.count++;
    else stories.set(c.author!, { name: c.author!, look: c.authorLook, slug: c.slug, count: 1 });
  }
  return { trending, fresh, stories: [...stories.values()], creators: new Set(user.map((c) => c.author)).size };
}

export async function getCommunity() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  return communityOf(await getAllChats(), Date.now());
}

// Reels: "facts" = sirf AI/humare, "log" = sirf logon ke (trending pehle), warna mix
export async function getFeedFor(mode?: "facts" | "log") {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  const all = await getAllChats();
  if (mode === "facts") return all.filter(isFact);
  if (mode === "log") return communityOf(all, Date.now()).trending;
  return mixFeed(all, Date.now());
}

// "26 November" (India time), ghante mein ek baar taaza
export async function getTodayLabel() {
  "use cache";
  cacheLife("hours");
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long" }).format(new Date());
}

// ================= 📺 Series + 📖 Exam =================

export async function getSeriesList() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  const all = await getAllChats();
  return SERIES.map((s) => {
    const eps = episodesOf(s, all);
    return { ...s, count: eps.length, cover: eps[0] ?? null, from: eps[0]?.era ?? "", to: eps.at(-1)?.era ?? "" };
  }).filter((s) => s.count > 0);
}

export async function getSeries(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  const s = SERIES.find((x) => x.id === id);
  if (!s) return null;
  return { ...s, episodes: episodesOf(s, await getAllChats()) };
}

// Exam topics + unke bane hue chats
export async function getExamData() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  const all = await getAllChats();
  const bySlug = new Map<string, Chat>();
  for (const c of all) if (c.exam) bySlug.set(c.exam.topic, c);
  return SYLLABUS.map((t) => ({ ...t, chat: bySlug.get(t.id) ?? null }));
}

// ☀️ Aaj ke 3: roz 3 alag-alag topic ke Facts chats (din bhar same, kal naye)
export async function getDaily3() {
  "use cache";
  cacheLife("hours");
  cacheTag(CHATS_TAG);
  const pool = (await getAllChats()).filter((c) => !c.author && !c.trending && c.fact.text);
  const day = istDate(new Date());
  let seed = [...day].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 100000) / 100000;
  const picked: Chat[] = [];
  const cats = new Set<string>();
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (const c of shuffled) {
    if (cats.has(c.category)) continue;
    picked.push(c);
    cats.add(c.category);
    if (picked.length === 3) break;
  }
  return picked;
}

// 🥇 Creator level sabse pehle badge mein
function withLevel(badges: Badge[], likes: number, followers: number): Badge[] {
  const lv = levelFor(likes, followers);
  return lv ? [{ icon: LEVELS[lv].icon, label: `${LEVELS[lv].label} creator` }, ...badges] : badges;
}

// ================= 🕰️ Timeline =================

export type TimelineItem = {
  slug: string;
  year: number;
  era: string;
  category: Category;
  cover: string;
  group: string;
  hook: string;
  en?: { group: string; hook: string };
  hd?: { group: string; hook: string };
};

// Saare Facts chats (AI + hamare), purane se naye
export async function getTimeline(): Promise<TimelineItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CHATS_TAG);
  const all = await getAllChats();
  return all
    .filter((c) => !c.author)
    .map((c) => ({
      slug: c.slug,
      year: yearOf(c.era),
      era: c.era,
      category: c.category,
      cover: c.cover,
      group: c.group,
      hook: c.hook,
      en: c.en ? { group: c.en.group, hook: c.en.hook } : undefined,
      hd: c.hd ? { group: c.hd.group, hook: c.hd.hook } : undefined,
    }))
    .filter((c) => c.year !== 99999)
    .sort((a, b) => a.year - b.year);
}
