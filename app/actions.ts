"use server";

import { randomBytes } from "node:crypto";

// Browser se server tak ke kaam: naam lena, like, report, AI se chat likhwana, chat post karna.
import { updateTag } from "next/cache";
import { stripEmoji } from "@/lib/chats";
import { chatAuthor, commentsSince, createCreator, creatorName, deleteCommentDb, fetchComment, fetchComments, insertComment, type CommentRow, dbWritable, fetchFollows, insertUserChat, postsSince, reportDb, takeAiQuotaDb, toggleFollowDb, toggleLikeDb, updateCreatorDb } from "@/lib/db";
import { findBadWords, mask } from "@/lib/badwords";
import { checkDraft, checkName, type Draft } from "@/lib/draft";
import { deviceId, idFromSecret, istDay, istMidnightIso, readSecret, setSecret } from "@/lib/me";
import { cleanCode, codeHash, lockSecret, newCode, unlockSecret } from "@/lib/recovery";
import { findRecoveryDb, setRecoveryDb, takeLimitDb } from "@/lib/db";
import { headers } from "next/headers";
import { slugify } from "@/lib/sources";
import { checkProfile } from "@/lib/profile";
import { revalidateTag } from "next/cache";
import type { ChatEn } from "@/lib/chats";
import { createCollabDb, deleteCollabDb, fetchActivity, getCollabDb, saveTranslation, saveTranslationHd, searchCreators, updateCollabDb, type CreatorHit } from "@/lib/db";
import { translateChat } from "@/lib/translate";
import { CHATS_TAG, getAllChats, getChatBySlug, profileTag } from "@/lib/store";
import { aiWriteDraft } from "@/lib/userChats";

const AI_PER_DAY = Number(process.env.USER_AI_PER_DAY) || 5;
const POSTS_PER_DAY = Number(process.env.USER_POSTS_PER_DAY) || 10;
const REPORT_LIMIT = Number(process.env.REPORT_HIDE_AT) || 3;
const COVERS = ["#1F6FB2", "#B8480A", "#8B3FA8", "#2E7D5B", "#C2412D", "#14213D", "#8A5300"];
const NO_DB = "Abhi database set nahi hai (SUPABASE keys .env.local mein daalo)";

// Error ko user ke samajhne layak line mein badlo (poora page crash na ho)
function friendly(err: unknown, fallback: string) {
  const msg = err instanceof Error ? err.message : "";
  console.error("[action]", msg || err);
  return msg.startsWith("SCHEMA: ") ? msg.slice(8).split(" (")[0] : fallback;
}

const validSlug = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9-]{1,90}$/.test(s);

export async function getMe(): Promise<{ name: string | null }> {
  const device = await deviceId();
  if (!device) return { name: null };
  try {
    return { name: await creatorName(device) };
  } catch {
    return { name: null };
  }
}

export async function claimName(raw: string): Promise<{ name?: string; error?: string }> {
  if (!dbWritable) return { error: NO_DB };
  const checked = checkName(raw);
  if (!checked.name) return { error: checked.error };
  try {
    const device = (await deviceId({ create: true }))!;
    const existing = await creatorName(device);
    if (existing) return { name: existing }; // ek browser = ek naam
    const res = await createCreator(device, checked.name);
    if (res === "taken") return { error: `@${checked.name} pehle se kisi ka hai, doosra try karo` };
    return { name: checked.name };
  } catch (err) {
    return { error: friendly(err, "Naam save nahi hua, thodi der baad try karo") };
  }
}

export async function toggleLike(slug: string): Promise<{ likes?: number; liked?: boolean; error?: string }> {
  if (!validSlug(slug)) return { error: "Galat chat" };
  if (!dbWritable) return { error: NO_DB };
  try {
    const device = (await deviceId({ create: true }))!;
    return await toggleLikeDb(slug, device);
  } catch (err) {
    console.error("[like]", err);
    return { error: "Like nahi hua, thodi der baad try karo" };
  }
}

export async function reportChat(slug: string): Promise<{ ok: boolean }> {
  if (!validSlug(slug) || !dbWritable) return { ok: false };
  try {
    const device = (await deviceId({ create: true }))!;
    const n = await reportDb(slug, device, REPORT_LIMIT);
    if (n >= REPORT_LIMIT) updateTag(CHATS_TAG); // chat chhup gaya, feed taaza karo
    return { ok: true };
  } catch (err) {
    console.error("[report]", err);
    return { ok: false };
  }
}

export async function aiDraft(input: { scene: string; characters: string; remixOf?: string }): Promise<{ draft?: Draft; left?: number; error?: string }> {
  if (!dbWritable) return { error: NO_DB };
  const scene = String(input.scene ?? "").trim();
  if (scene.length < 8) return { error: "Scene thoda detail mein likho (kam se kam ek line)" };

  try {
    const device = await deviceId();
    if (!device || !(await creatorName(device))) return { error: "Pehle apna @naam chuno" };
    const ok = await takeAiQuotaDb(device, istDay(), AI_PER_DAY);
    if (!ok) return { error: `Aaj ke ${AI_PER_DAY} jaadu wale chats ho gaye. Kal phir aana, ya khud likho ✍️` };
  } catch (err) {
    return { error: friendly(err, "Abhi bahut bheed hai, 1 minute baad try karo") };
  }

  try {
    const base = validSlug(input.remixOf) ? await getChatBySlug(input.remixOf) : undefined;
    const draft = await aiWriteDraft({ scene, characters: String(input.characters ?? ""), base });
    return { draft };
  } catch (err) {
    console.error("[aiDraft]", err);
    return { error: "Abhi bahut bheed hai, 1 minute baad try karo" };
  }
}

export type PostResult =
  | { status: "published" | "pending"; slug: string; reasons: string[]; publishAt?: string }
  | { status: "rejected"; reasons: string[] }
  | { status: "error"; reasons: string[] };

export type PostOptions = { publishAt?: string; collabId?: string };

export async function postChat(draft: Draft, opts: PostOptions = {}): Promise<PostResult> {
  try {
    return await postChatInner(draft, opts);
  } catch (err) {
    return { status: "error", reasons: [friendly(err, "Post nahi hua, thodi der baad try karo")] };
  }
}

async function postChatInner(draft: Draft, opts: PostOptions): Promise<PostResult> {
  if (!dbWritable) return { status: "error", reasons: [NO_DB] };
  const device = await deviceId();
  const author = device ? await creatorName(device) : null;
  if (!device || !author) return { status: "error", reasons: ["Pehle apna @naam chuno"] };

  const checked = checkDraft(draft);
  if (!checked.value) return { status: "error", reasons: checked.errors };
  const v = checked.value;

  if ((await postsSince(device, istMidnightIso())) >= POSTS_PER_DAY)
    return { status: "error", reasons: [`Aaj ke ${POSTS_PER_DAY} chats ho gaye. Kal aur daalna 🙏`] };

  // ⏰ Schedule: 5 minute se 7 din ke beech
  let publishAt: string | undefined;
  if (opts.publishAt) {
    const at = Date.parse(opts.publishAt);
    if (!Number.isFinite(at) || at < Date.now() + 60_000 || at > Date.now() + 7 * 86_400_000)
      return { status: "error", reasons: ["Schedule ka time 5 minute se 7 din ke beech rakho"] };
    publishAt = new Date(at).toISOString();
  }

  // 🤝 Collab: doosra likhne wala bhi credit mein
  let coauthor: string | undefined;
  if (opts.collabId) {
    const row = await getCollabDb(opts.collabId);
    if (row && (row.owner === author || row.partner === author)) coauthor = (row.owner === author ? row.partner : row.owner) ?? undefined;
  }

  const remixBase = validSlug(draft.remixOf) ? await getChatBySlug(draft.remixOf) : undefined;
  const day = istDay();
  const slug = `${slugify(stripEmoji(v.group)).slice(0, 40) || "chat"}-${Date.now().toString(36).slice(-5)}`;
  // Koi AI check nahi: gaali filter (checkDraft) pass = seedha live
  const status = "published";

  await insertUserChat({
    slug,
    topic_key: slug,
    kind: "user",
    status,
    author,
    author_id: device,
    challenge: draft.challenge ? day : null,
    review: { check: "badwords" },
    ...(publishAt ? { publish_at: publishAt } : {}),
    data: {
      slug,
      group: v.group,
      hook: v.hook,
      era: v.era,
      category: v.category,
      cover: COVERS[Math.floor(Math.random() * COVERS.length)],
      members: v.members,
      lines: v.lines,
      fact: { text: v.note, source: v.noteUrl ? new URL(v.noteUrl).hostname.replace(/^www\./, "") : "", url: v.noteUrl },
      author,
      ...(remixBase ? { remixOf: { slug: remixBase.slug, group: remixBase.group } } : {}),
      ...(draft.challenge ? { challenge: day } : {}),
      ...(coauthor ? { coauthor } : {}),
    },
  });

  if (opts.collabId && coauthor !== undefined) await deleteCollabDb(opts.collabId).catch(() => {});
  updateTag(CHATS_TAG); // apna chat turant feed mein dikhe
  return { status, slug, reasons: [], publishAt };
}

// ================= Follow + profile =================

const validName = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9_]{3,20}$/.test(s);

async function myName() {
  const device = await deviceId();
  const name = device ? await creatorName(device) : null;
  return { device, name };
}

export async function toggleFollow(target: string): Promise<{ following?: boolean; error?: string; needName?: boolean }> {
  if (!validName(target)) return { error: "Galat user" };
  if (!dbWritable) return { error: NO_DB };
  let name: string | null;
  try {
    name = (await myName()).name;
  } catch (err) {
    return { error: friendly(err, "Follow nahi hua, thodi der baad try karo") };
  }
  if (!name) return { needName: true, error: "Follow karne ke liye pehle apna @naam banao" };
  if (name === target) return { error: "Khud ko follow nahi kar sakte 😄" };
  try {
    const following = await toggleFollowDb(name, target);
    updateTag(profileTag(target));
    updateTag(profileTag(name));
    return { following };
  } catch (err) {
    return { error: friendly(err, "Follow nahi hua, thodi der baad try karo") };
  }
}

// Main kisko follow karta hoon (browser mein yaad rakhne ke liye)
export async function myFollowing(): Promise<{ me: string | null; following: string[] }> {
  if (!dbWritable) return { me: null, following: [] };
  try {
    const { name } = await myName();
    if (!name) return { me: null, following: [] };
    return { me: name, following: (await fetchFollows(name)).following };
  } catch {
    return { me: null, following: [] };
  }
}

export async function updateProfile(input: { bio: string; avatar: string; color: string }): Promise<{ ok?: boolean; error?: string }> {
  if (!dbWritable) return { error: NO_DB };
  const checked = checkProfile(input);
  if (!checked.value) return { error: checked.error };
  try {
    const { device, name } = await myName();
    if (!device || !name) return { error: "Pehle apna @naam banao" };
    await updateCreatorDb(device, checked.value);
    updateTag(profileTag(name));
    updateTag(CHATS_TAG); // reels mein naya avatar
    return { ok: true };
  } catch (err) {
    return { error: friendly(err, "Save nahi hua, thodi der baad try karo") };
  }
}

// ================= 💬 Comments =================

const COMMENTS_PER_DAY = Number(process.env.USER_COMMENTS_PER_DAY) || 50;

export async function getComments(slug: string): Promise<{ comments: CommentRow[]; me: string | null; owner: string | null; error?: string }> {
  if (!validSlug(slug)) return { comments: [], me: null, owner: null, error: "Galat chat" };
  if (!dbWritable) return { comments: [], me: null, owner: null, error: NO_DB };
  try {
    const [comments, { name }, owner] = await Promise.all([fetchComments(slug), myName(), chatAuthor(slug)]);
    return { comments, me: name, owner };
  } catch (err) {
    return { comments: [], me: null, owner: null, error: friendly(err, "Comments load nahi hue") };
  }
}

export async function addComment(slug: string, raw: string): Promise<{ comment?: CommentRow; error?: string; needName?: boolean }> {
  if (!validSlug(slug)) return { error: "Galat chat" };
  if (!dbWritable) return { error: NO_DB };
  const text = String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!text) return { error: "Kuch toh likho 😄" };
  const bad = findBadWords(text);
  if (bad.length) return { error: `Gande shabd hatao: ${bad.slice(0, 3).map(mask).join(", ")}` };
  if (/(\+?91[\s-]?)?[6-9]\d{9}\b/.test(text) || /[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) return { error: "Phone number ya email mat daalo" };
  try {
    const { name } = await myName();
    if (!name) return { needName: true, error: "Comment karne ke liye pehle apna @naam banao" };
    if ((await commentsSince(name, istMidnightIso())) >= COMMENTS_PER_DAY) return { error: "Aaj ke comments ho gaye, kal aur 🙏" };
    const comment = await insertComment(slug, name, text);
    updateTag(CHATS_TAG); // ginti taaza ho
    return { comment };
  } catch (err) {
    return { error: friendly(err, "Comment nahi hua, thodi der baad try karo") };
  }
}

// Apna comment, ya apne chat pe kisi ka bhi comment hata sakte ho
export async function deleteComment(id: number): Promise<{ ok?: boolean; error?: string }> {
  if (!Number.isInteger(id) || !dbWritable) return { error: "Galat comment" };
  try {
    const [{ name }, c] = await Promise.all([myName(), fetchComment(id)]);
    if (!name || !c) return { error: "Comment nahi mila" };
    if (c.author !== name && (await chatAuthor(c.slug)) !== name) return { error: "Ye comment tum nahi hata sakte" };
    await deleteCommentDb(id);
    updateTag(CHATS_TAG);
    return { ok: true };
  } catch (err) {
    return { error: friendly(err, "Delete nahi hua") };
  }
}

// ================= 🌐 English =================

// Chat English/हिंदी mein chahiye aur abhi translate nahi hua: AI se karwao, save karo (agli baar seedha milega)
const translating = new Map<string, Promise<ChatEn>>();

export async function translateNow(slug: string, lang: "en" | "hd" = "en"): Promise<{ en?: ChatEn; error?: string }> {
  if (!validSlug(slug) || (lang !== "en" && lang !== "hd")) return { error: "Bad chat" };
  try {
    const chat = await getChatBySlug(slug);
    if (!chat) return { error: "Chat not found" };
    const have = lang === "hd" ? chat.hd : chat.en;
    if (have) return { en: have };
    // Ek saath do log maange toh AI ek hi baar chale
    const key = `${lang}:${slug}`;
    let job = translating.get(key);
    if (!job) {
      job = translateChat(chat, lang).then(async (data) => {
        if (dbWritable) await (lang === "hd" ? saveTranslationHd : saveTranslation)(slug, data).catch((e) => console.error("[translate] save:", e));
        revalidateTag(CHATS_TAG, "max");
        return data;
      });
      translating.set(key, job);
      job.finally(() => translating.delete(key)).catch(() => {});
    }
    return { en: await job };
  } catch (err) {
    return { error: friendly(err, "Translation is busy, try again in a minute") };
  }
}

// ================= 🔎 Search (Insta jaisa) =================

export type ChatHit = { slug: string; group: string; groupEn?: string; groupHd?: string; hook: string; hookEn?: string; hookHd?: string; cover: string; short: string; author?: string };

export async function search(raw: string): Promise<{ users: CreatorHit[]; chats: ChatHit[] }> {
  const q = String(raw ?? "").trim().toLowerCase().replace(/^@/, "").slice(0, 40);
  if (q.length < 1) return { users: [], chats: [] };
  const [users, all] = await Promise.all([searchCreators(q).catch(() => []), getAllChats()]);
  const chats = all
    .filter((c) =>
      [c.group, c.hook, c.en?.group, c.en?.hook, c.hd?.group, c.hd?.hook, c.author, c.category, ...c.members.map((m) => m.name)].some((t) => t?.toLowerCase().includes(q)),
    )
    .slice(0, 30)
    .map((c) => ({
      slug: c.slug,
      group: c.group,
      groupEn: c.en?.group,
      hook: c.hook,
      hookEn: c.en?.hook,
      groupHd: c.hd?.group,
      hookHd: c.hd?.hook,
      cover: c.cover,
      short: c.members[0]?.short ?? "??",
      author: c.author,
    }));
  return { users, chats };
}

// 🔔 Profile pe laal dot: sabse nayi activity kab hui
export async function activityLatest(): Promise<{ at: string | null }> {
  if (!dbWritable) return { at: null };
  try {
    const { name } = await myName();
    if (!name) return { at: null };
    return { at: (await fetchActivity(name))[0]?.at ?? null };
  } catch {
    return { at: null };
  }
}

// ================= 🤝 Collab chat: do log, ek chat =================

export type CollabState = { id: string; owner: string; partner: string | null; me: string; data: Draft; updatedAt: string; updatedBy: string | null };

export async function createCollab(draft: Draft): Promise<{ id?: string; error?: string }> {
  if (!dbWritable) return { error: NO_DB };
  try {
    const { name } = await myName();
    if (!name) return { error: "Pehle apna @naam chuno" };
    const id = randomBytes(6).toString("hex");
    await createCollabDb(id, name, draft);
    return { id };
  } catch (err) {
    return { error: friendly(err, "Collab shuru nahi hua") };
  }
}

// Link kholte hi: owner ho toh wapas, naya insaan ho (aur jagah khaali ho) toh partner ban jao
export async function loadCollab(id: string): Promise<{ state?: CollabState; error?: string }> {
  if (!/^[a-f0-9]{12}$/.test(id) || !dbWritable) return { error: "Galat collab link" };
  try {
    const { name } = await myName();
    if (!name) return { error: "Collab ke liye pehle apna @naam chuno" };
    const row = await getCollabDb(id);
    if (!row) return { error: "Ye collab khatam ho gaya (shayad post ho chuka)" };
    let partner = row.partner;
    if (name !== row.owner && !partner) {
      await updateCollabDb(id, { partner: name });
      partner = name;
    }
    if (name !== row.owner && name !== partner) return { error: `Is collab mein pehle se @${row.owner} aur @${partner} hain` };
    return { state: { id, owner: row.owner, partner, me: name, data: row.data as Draft, updatedAt: row.updated_at, updatedBy: row.updated_by } };
  } catch (err) {
    return { error: friendly(err, "Collab load nahi hua") };
  }
}

export async function saveCollab(id: string, draft: Draft): Promise<{ updatedAt?: string; error?: string }> {
  if (!/^[a-f0-9]{12}$/.test(id) || !dbWritable) return { error: "Galat collab" };
  try {
    const { name } = await myName();
    const row = await getCollabDb(id);
    if (!row || !name || (name !== row.owner && name !== row.partner)) return { error: "Collab nahi mila" };
    if (JSON.stringify(draft).length > 60_000) return { error: "Chat bahut lamba ho gaya" };
    await updateCollabDb(id, { data: draft, updated_by: name });
    return { updatedAt: new Date().toISOString() };
  } catch (err) {
    return { error: friendly(err, "Save nahi hua") };
  }
}

// ================= 🔑 Recovery code =================

// Naya code banao (purana code band ho jaata hai). Code sirf isi jawab mein milta hai.
export async function makeRecoveryCode(): Promise<{ code?: string; error?: string }> {
  if (!dbWritable) return { error: NO_DB };
  try {
    const secret = await readSecret();
    const { device, name } = await myName();
    if (!secret || !device || !name) return { error: "Pehle apna @naam banao" };
    const code = newCode();
    const clean = cleanCode(code)!;
    await setRecoveryDb(device, codeHash(clean), lockSecret(secret, clean));
    return { code };
  } catch (err) {
    return { error: friendly(err, "Code nahi bana, thodi der baad try karo") };
  }
}

// Code daalo -> is browser mein wahi account
export async function restoreAccount(raw: string): Promise<{ name?: string; error?: string }> {
  if (!dbWritable) return { error: NO_DB };
  const code = cleanCode(String(raw ?? ""));
  if (!code) return { error: "Code 12 akshar ka hota hai, jaise ABCD-EFGH-JKMN" };
  try {
    // Andaaza lagane walon ke liye: ek network se din mein 20 koshish
    const h = await headers();
    const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
    const okTry = await takeLimitDb(`restore:${codeHash(ip).slice(0, 32)}`, istDay(), 20);
    if (!okTry) return { error: "Aaj bahut koshish ho gayi. Kal try karo." };

    const row = await findRecoveryDb(codeHash(code));
    const secret = row && unlockSecret(row.recovery_enc, code);
    if (!row || !secret || idFromSecret(secret) !== row.device_id) return { error: "Ye code galat hai. Dhyaan se dobara likho." };
    await setSecret(secret);
    return { name: row.name };
  } catch (err) {
    return { error: friendly(err, "Account wapas nahi aaya, thodi der baad try karo") };
  }
}
