// Supabase se baat karne wala chhota helper (seedha REST API, koi extra package nahi)
import "server-only";
import type { Chat, ChatEn } from "./chats";

export type ChatStatus = "published" | "pending" | "rejected";
export type ChatRow = {
  slug: string;
  topic_key: string;
  kind: "history" | "trending" | "user";
  status: ChatStatus;
  data: Chat;
  review?: unknown;
  created_at?: string;
  author?: string | null;
  challenge?: string | null;
  publish_at?: string | null;
};

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const dbReady = Boolean(url && anonKey);
export const dbWritable = Boolean(url && serviceKey);

// 404 = table/function hi nahi mili: matlab schema-v2.sql / schema-v3.sql nahi chala
export const SCHEMA_HINT = "Database setup adhoora hai: Supabase > SQL Editor mein supabase folder ki saari schema files (v2 se v7 tak) chalao";
async function fail(res: Response, what: string) {
  const body = await res.text();
  if (res.status === 404 || /PGRST20[25]|does not exist|schema cache/i.test(body)) return new Error(`SCHEMA: ${SCHEMA_HINT} (${body.slice(0, 160)})`);
  return new Error(`Supabase ${what} failed: ${res.status} ${body.slice(0, 300)}`);
}

function headers(key: string) {
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}

// Website ke liye: sirf published chats, naye pehle
export async function fetchPublishedChats(limit = 500): Promise<ChatRow[]> {
  if (!dbReady) return [];
  const base = `${url}/rest/v1/chats?status=eq.published&order=created_at.desc&limit=${limit}`;
  // ⏰ Scheduled chats apne time se pehle nahi dikhte (schema-v6). Column na ho toh purana tareeka.
  const now = new Date().toISOString();
  let res = await fetch(
    `${base}&select=slug,topic_key,kind,status,data,created_at,publish_at&or=(publish_at.is.null,publish_at.lte.${encodeURIComponent(now)})`,
    { headers: headers(anonKey!) },
  );
  if (!res.ok) res = await fetch(`${base}&select=slug,topic_key,kind,status,data,created_at`, { headers: headers(anonKey!) });
  if (!res.ok) throw new Error(`Supabase read failed: ${res.status} ${await res.text()}`);
  return res.json();
}

// Factory ke liye: ye topics pehle se bane hain kya?
export async function existingTopicKeys(keys: string[]): Promise<Set<string>> {
  if (!dbWritable || keys.length === 0) return new Set();
  const list = keys.map((k) => `"${k.replace(/"/g, "")}"`).join(",");
  const res = await fetch(`${url}/rest/v1/chats?select=topic_key&topic_key=in.(${encodeURIComponent(list)})`, {
    headers: headers(serviceKey!),
  });
  if (!res.ok) throw new Error(`Supabase read failed: ${res.status} ${await res.text()}`);
  const rows: { topic_key: string }[] = await res.json();
  return new Set(rows.map((r) => r.topic_key));
}

export async function insertChat(row: ChatRow) {
  if (!dbWritable) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY set nahi hai");
  const res = await fetch(`${url}/rest/v1/chats`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase insert failed: ${res.status} ${await res.text()}`);
}

// ================= v2: users ke chats, likes, reports =================

export type UserChatRow = ChatRow & { kind: "user"; author: string; author_id: string };

export type Stats = { likes: number; comments: number };

// Har chat ke likes + comments ki ginti (seed chats ke bhi). Table na ho toh khaali.
export async function fetchStats(): Promise<Map<string, Stats>> {
  if (!dbReady) return new Map();
  const get = (cols: string, filter: string) =>
    fetch(`${url}/rest/v1/chat_stats?select=${cols}&${filter}&limit=10000`, { headers: headers(anonKey!) });
  let res = await get("slug,likes,comments", "or=(likes.gt.0,comments.gt.0)");
  if (!res.ok) res = await get("slug,likes", "likes=gt.0"); // schema-v4 abhi nahi chala
  if (!res.ok) return new Map(); // schema-v2 bhi nahi chala, phir bhi site chale
  const rows: { slug: string; likes: number; comments?: number }[] = await res.json();
  return new Map(rows.map((r) => [r.slug, { likes: r.likes ?? 0, comments: r.comments ?? 0 }]));
}

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: headers(serviceKey!),
    body: JSON.stringify(args),
  });
  if (!res.ok) throw await fail(res, name);
  return res.json();
}

export const toggleLikeDb = (slug: string, device: string) =>
  rpc<{ likes: number; liked: boolean }>("toggle_like", { p_slug: slug, p_device: device });

export const reportDb = (slug: string, device: string, limit: number) =>
  rpc<number>("report_chat", { p_slug: slug, p_device: device, p_limit: limit });

export const takeAiQuotaDb = (device: string, day: string, max: number) =>
  rpc<boolean>("use_ai_quota", { p_device: device, p_day: day, p_max: max });

export async function creatorName(device: string): Promise<string | null> {
  if (!dbWritable) return null;
  const res = await fetch(`${url}/rest/v1/creators?select=name&device_id=eq.${encodeURIComponent(device)}`, {
    headers: headers(serviceKey!),
  });
  if (!res.ok) throw await fail(res, "read");
  const rows: { name: string }[] = await res.json();
  return rows[0]?.name ?? null;
}

// "taken" = ye naam kisi aur ka hai
export async function createCreator(device: string, name: string): Promise<"ok" | "taken"> {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/creators`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ device_id: device, name }),
  });
  if (res.status === 409) return "taken";
  if (!res.ok) throw await fail(res, "insert");
  return "ok";
}

// Aaj is device ne kitne chats post kiye (spam rokne ke liye)
export async function postsSince(device: string, sinceIso: string): Promise<number> {
  if (!dbWritable) return 0;
  const res = await fetch(
    `${url}/rest/v1/chats?select=slug&author_id=eq.${encodeURIComponent(device)}&created_at=gte.${encodeURIComponent(sinceIso)}`,
    { headers: headers(serviceKey!) },
  );
  if (!res.ok) throw await fail(res, "read");
  return ((await res.json()) as unknown[]).length;
}

export async function insertUserChat(row: UserChatRow) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/chats`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw await fail(res, "insert");
}

// ================= v3: profile, follow, activity =================

export type CreatorRow = { name: string; bio: string; avatar: string; color: string; created_at: string };

const enc = encodeURIComponent;

async function serviceGet<T>(path: string): Promise<T> {
  const res = await fetch(`${url}/rest/v1/${path}`, { headers: headers(serviceKey!) });
  if (!res.ok) throw await fail(res, "read");
  return res.json();
}

// Sabke avatar/rang (reels mein @naam ke saath dikhane ke liye)
export async function fetchCreatorLooks(): Promise<Map<string, { avatar: string; color: string }>> {
  if (!dbWritable) return new Map();
  try {
    const rows = await serviceGet<{ name: string; avatar: string; color: string }[]>("creators?select=name,avatar,color&limit=10000");
    return new Map(rows.map((r) => [r.name, { avatar: r.avatar ?? "", color: r.color ?? "" }]));
  } catch {
    return new Map(); // schema-v3.sql abhi nahi chala
  }
}

export async function fetchCreator(name: string): Promise<CreatorRow | null> {
  if (!dbWritable) return null;
  try {
    const rows = await serviceGet<CreatorRow[]>(`creators?select=name,bio,avatar,color,created_at&name=eq.${enc(name)}`);
    return rows[0] ?? null;
  } catch {
    // schema-v3 nahi chala: purane columns se kaam chalao
    const rows = await serviceGet<{ name: string; created_at: string }[]>(`creators?select=name,created_at&name=eq.${enc(name)}`).catch(() => []);
    return rows[0] ? { ...rows[0], bio: "", avatar: "", color: "#d48a1e" } : null;
  }
}

export async function fetchFollows(name: string): Promise<{ followers: string[]; following: string[] }> {
  if (!dbWritable) return { followers: [], following: [] };
  try {
    const [a, b] = await Promise.all([
      serviceGet<{ follower: string }[]>(`follows?select=follower&followee=eq.${enc(name)}&order=created_at.desc&limit=5000`),
      serviceGet<{ followee: string }[]>(`follows?select=followee&follower=eq.${enc(name)}&order=created_at.desc&limit=5000`),
    ]);
    return { followers: a.map((r) => r.follower), following: b.map((r) => r.followee) };
  } catch {
    return { followers: [], following: [] };
  }
}

// true = ab follow kar rahe ho, false = unfollow ho gaya
export async function toggleFollowDb(follower: string, followee: string): Promise<boolean> {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const del = await fetch(`${url}/rest/v1/follows?follower=eq.${enc(follower)}&followee=eq.${enc(followee)}`, {
    method: "DELETE",
    headers: { ...headers(serviceKey!), Prefer: "return=representation" },
  });
  if (!del.ok) throw await fail(del, "delete");
  if (((await del.json()) as unknown[]).length) return false;
  const ins = await fetch(`${url}/rest/v1/follows`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ follower, followee }),
  });
  if (!ins.ok) throw await fail(ins, "insert");
  return true;
}

export async function updateCreatorDb(device: string, fields: { bio: string; avatar: string; color: string }) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/creators?device_id=eq.${enc(device)}`, {
    method: "PATCH",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify(fields),
  });
  if (!res.ok) throw await fail(res, "update");
}

export type Activity = { type: "like" | "follow" | "remix" | "comment" | "mention"; who: string; slug: string | null; group: string | null; at: string; text?: string | null };

export async function fetchActivity(name: string): Promise<Activity[]> {
  if (!dbWritable) return [];
  try {
    return await rpc<Activity[]>("creator_activity", { p_name: name, p_limit: 40 });
  } catch {
    return [];
  }
}

// ================= v4: comments =================

export type CommentRow = { id: number; slug: string; author: string; text: string; created_at: string; look?: { avatar: string; color: string } };

export async function fetchComments(slug: string): Promise<CommentRow[]> {
  if (!dbWritable) return [];
  try {
    const rows = await serviceGet<(Omit<CommentRow, "look"> & { creators?: { avatar: string; color: string } | null })[]>(
      `comments?select=id,slug,author,text,created_at,creators(avatar,color)&slug=eq.${enc(slug)}&order=created_at.asc&limit=300`,
    );
    return rows.map(({ creators, ...r }) => ({ ...r, look: creators ?? undefined }));
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("SCHEMA: ")) throw new Error(`SCHEMA: ${COMMENTS_HINT}`);
    throw err;
  }
}

export const COMMENTS_HINT = "Comments abhi set nahi hain: Supabase > SQL Editor mein schema-v4.sql chalao";

export async function insertComment(slug: string, author: string, text: string): Promise<CommentRow> {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/comments?select=id,slug,author,text,created_at`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "return=representation" },
    body: JSON.stringify({ slug, author, text }),
  });
  if (!res.ok) {
    const e = await fail(res, "insert");
    throw e.message.startsWith("SCHEMA: ") ? new Error(`SCHEMA: ${COMMENTS_HINT}`) : e;
  }
  return ((await res.json()) as CommentRow[])[0];
}

export async function fetchComment(id: number): Promise<{ slug: string; author: string } | null> {
  if (!dbWritable) return null;
  const rows = await serviceGet<{ slug: string; author: string }[]>(`comments?select=slug,author&id=eq.${id}`);
  return rows[0] ?? null;
}

export async function deleteCommentDb(id: number) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/comments?id=eq.${id}`, { method: "DELETE", headers: headers(serviceKey!) });
  if (!res.ok) throw await fail(res, "delete");
}

export async function commentsSince(author: string, sinceIso: string): Promise<number> {
  if (!dbWritable) return 0;
  const rows = await serviceGet<unknown[]>(`comments?select=id&author=eq.${enc(author)}&created_at=gte.${enc(sinceIso)}`);
  return rows.length;
}

// Chat ka asli author (comments delete karne ke haq ke liye)
export async function chatAuthor(slug: string): Promise<string | null> {
  if (!dbWritable) return null;
  const rows = await serviceGet<{ author: string | null }[]>(`chats?select=author&slug=eq.${enc(slug)}`).catch(() => []);
  return rows[0]?.author ?? null;
}

// ================= v5: English translations =================

export async function fetchTranslations(): Promise<Map<string, ChatEn>> {
  if (!dbReady) return new Map();
  const res = await fetch(`${url}/rest/v1/translations?select=slug,data&limit=10000`, { headers: headers(anonKey!) });
  if (!res.ok) return new Map(); // schema-v5 abhi nahi chala
  const rows: { slug: string; data: ChatEn }[] = await res.json();
  return new Map(rows.map((r) => [r.slug, r.data]));
}

export async function saveTranslation(slug: string, data: ChatEn) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/translations?on_conflict=slug`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ slug, data }),
  });
  if (!res.ok) {
    const e = await fail(res, "insert");
    throw e.message.startsWith("SCHEMA: ") ? new Error("SCHEMA: English ke liye Supabase > SQL Editor mein schema-v5.sql chalao") : e;
  }
}

// ================= 🔎 Search: @naam se log dhoondo =================

export type CreatorHit = { name: string; bio: string; avatar: string; color: string };

export async function searchCreators(q: string, limit = 20): Promise<CreatorHit[]> {
  const term = q.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);
  if (!dbWritable || !term) return [];
  try {
    // Pehle jinka naam isi se shuru hota hai, phir jinke naam mein kahin bhi hai
    const [starts, anywhere] = await Promise.all([
      serviceGet<CreatorHit[]>(`creators?select=name,bio,avatar,color&name=like.${enc(term)}*&order=name&limit=${limit}`),
      serviceGet<CreatorHit[]>(`creators?select=name,bio,avatar,color&name=like.*${enc(term)}*&order=name&limit=${limit}`),
    ]);
    const seen = new Set<string>();
    return [...starts, ...anywhere].filter((c) => !seen.has(c.name) && seen.add(c.name)).slice(0, limit);
  } catch {
    // schema-v3 nahi chala (bio/avatar nahi): sirf naam
    const rows = await serviceGet<{ name: string }[]>(`creators?select=name&name=like.*${enc(term)}*&limit=${limit}`).catch(() => []);
    return rows.map((r) => ({ name: r.name, bio: "", avatar: "", color: "#d48a1e" }));
  }
}

// ================= v6: Hindi, collab, admin =================

export async function fetchTranslationsHd(): Promise<Map<string, ChatEn>> {
  if (!dbReady) return new Map();
  const res = await fetch(`${url}/rest/v1/translations_hd?select=slug,data&limit=10000`, { headers: headers(anonKey!) });
  if (!res.ok) return new Map();
  const rows: { slug: string; data: ChatEn }[] = await res.json();
  return new Map(rows.map((r) => [r.slug, r.data]));
}

export async function saveTranslationHd(slug: string, data: ChatEn) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/translations_hd?on_conflict=slug`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ slug, data }),
  });
  if (!res.ok) {
    const e = await fail(res, "insert");
    throw e.message.startsWith("SCHEMA: ") ? new Error("SCHEMA: Hindi ke liye Supabase > SQL Editor mein schema-v6.sql chalao") : e;
  }
}

export type CollabRow = { id: string; owner: string; partner: string | null; data: unknown; updated_by: string | null; updated_at: string };
const V6_HINT = "Collab ke liye Supabase > SQL Editor mein schema-v6.sql chalao";

export async function createCollabDb(id: string, owner: string, data: unknown) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/collab_drafts`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ id, owner, data, updated_by: owner }),
  });
  if (!res.ok) {
    const e = await fail(res, "insert");
    throw e.message.startsWith("SCHEMA: ") ? new Error(`SCHEMA: ${V6_HINT}`) : e;
  }
}

export async function getCollabDb(id: string): Promise<CollabRow | null> {
  if (!dbWritable) return null;
  try {
    const rows = await serviceGet<CollabRow[]>(`collab_drafts?select=id,owner,partner,data,updated_by,updated_at&id=eq.${enc(id)}`);
    return rows[0] ?? null;
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("SCHEMA: ")) throw new Error(`SCHEMA: ${V6_HINT}`);
    throw err;
  }
}

export async function updateCollabDb(id: string, fields: Partial<Pick<CollabRow, "partner" | "data" | "updated_by">>) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/collab_drafts?id=eq.${enc(id)}`, {
    method: "PATCH",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ ...fields, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) throw await fail(res, "update");
}

export async function deleteCollabDb(id: string) {
  if (!dbWritable) return;
  await fetch(`${url}/rest/v1/collab_drafts?id=eq.${enc(id)}`, { method: "DELETE", headers: headers(serviceKey!) });
}

// ---- 🛡️ Admin ----
export type AdminChat = { slug: string; kind: string; status: string; data: Chat; created_at: string; author?: string | null; review?: unknown };

export async function adminChats(filter: string, limit = 60): Promise<AdminChat[]> {
  if (!dbWritable) return [];
  return serviceGet<AdminChat[]>(`chats?select=slug,kind,status,data,created_at,author,review&${filter}&order=created_at.desc&limit=${limit}`);
}

export async function adminReported(): Promise<{ slug: string; reports: number }[]> {
  if (!dbWritable) return [];
  return serviceGet<{ slug: string; reports: number }[]>(`chat_stats?select=slug,reports&reports=gt.0&order=reports.desc&limit=60`).catch(() => []);
}

export async function adminComments(limit = 60): Promise<CommentRow[]> {
  if (!dbWritable) return [];
  return serviceGet<CommentRow[]>(`comments?select=id,slug,author,text,created_at&order=created_at.desc&limit=${limit}`).catch(() => []);
}

export async function setChatStatus(slug: string, status: ChatStatus) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/chats?slug=eq.${enc(slug)}`, {
    method: "PATCH",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw await fail(res, "update");
}

export async function clearReports(slug: string) {
  if (!dbWritable) return;
  await fetch(`${url}/rest/v1/chat_stats?slug=eq.${enc(slug)}`, {
    method: "PATCH",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ reports: 0 }),
  });
}

// ================= v7: 🔑 recovery code =================

const V7_HINT = "Iske liye Supabase > SQL Editor mein schema-v7.sql chalao";
async function failV7(res: Response, what: string) {
  const e = await fail(res, what);
  return e.message.startsWith("SCHEMA:") ? new Error(`SCHEMA: ${V7_HINT}`) : e;
}

export async function setRecoveryDb(device: string, hash: string, locked: string) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/creators?device_id=eq.${enc(device)}`, {
    method: "PATCH",
    headers: { ...headers(serviceKey!), Prefer: "return=minimal" },
    body: JSON.stringify({ recovery_hash: hash, recovery_enc: locked }),
  });
  if (!res.ok) throw await failV7(res, "update");
}

export async function findRecoveryDb(hash: string): Promise<{ device_id: string; name: string; recovery_enc: string } | null> {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/creators?select=device_id,name,recovery_enc&recovery_hash=eq.${enc(hash)}`, { headers: headers(serviceKey!) });
  if (!res.ok) throw await failV7(res, "read");
  const rows: { device_id: string; name: string; recovery_enc: string }[] = await res.json();
  return rows[0] ?? null;
}

// Din bhar ki limit: true = chalega, false = aaj ka khatam
export async function takeLimitDb(key: string, day: string, max: number): Promise<boolean> {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/rpc/take_limit`, {
    method: "POST",
    headers: headers(serviceKey!),
    body: JSON.stringify({ p_key: key, p_day: day, p_max: max }),
  });
  if (!res.ok) throw await failV7(res, "take_limit");
  return res.json();
}

// ================= v7: 🔔 push notifications =================

export type PushSub = { endpoint: string; p256dh: string; auth: string; lang: string };

export async function savePushSub(sub: PushSub, device: string | null) {
  if (!dbWritable) throw new Error("Database set nahi hai");
  const res = await fetch(`${url}/rest/v1/push_subs?on_conflict=endpoint`, {
    method: "POST",
    headers: { ...headers(serviceKey!), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ ...sub, device_id: device }),
  });
  if (!res.ok) throw await failV7(res, "insert");
}

export async function deletePushSub(endpoint: string) {
  if (!dbWritable) return;
  const res = await fetch(`${url}/rest/v1/push_subs?endpoint=eq.${enc(endpoint)}`, { method: "DELETE", headers: headers(serviceKey!) });
  if (!res.ok) throw await failV7(res, "delete");
}

export async function fetchPushSubs(after: number, limit = 500): Promise<(PushSub & { id: number })[]> {
  if (!dbWritable) return [];
  const res = await fetch(`${url}/rest/v1/push_subs?select=id,endpoint,p256dh,auth,lang&id=gt.${after}&order=id&limit=${limit}`, { headers: headers(serviceKey!) });
  if (!res.ok) throw await failV7(res, "read");
  return res.json();
}
