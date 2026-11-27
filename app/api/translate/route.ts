// 🌐 Jo chats abhi English / हिंदी mein nahi hain, unme se kuch ko translate karke save karo.
// Vercel Cron roz chalata hai. Local test: http://localhost:3000/api/translate?count=3
// ?lang=en ya ?lang=hd sirf ek bhasha; default dono (pehle English, phir हिंदी)
import type { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { dbWritable, saveTranslation, saveTranslationHd } from "@/lib/db";
import { CHATS_TAG, getAllChats } from "@/lib/store";
import { translateChat } from "@/lib/translate";

export const maxDuration = 300;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function GET(request: NextRequest) {
  const isDev = process.env.NODE_ENV === "development";
  const secret = process.env.CRON_SECRET;
  if (!isDev && (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!dbWritable) return Response.json({ error: "Database set nahi hai" }, { status: 500 });

  const count = Math.min(Math.max(Number(request.nextUrl.searchParams.get("count")) || Number(process.env.TRANSLATE_PER_RUN) || 15, 1), 40);
  const want = request.nextUrl.searchParams.get("lang");
  const all = await getAllChats();
  const jobs: { chat: (typeof all)[number]; lang: "en" | "hd" }[] = [
    ...(want === "hd" ? [] : all.filter((c) => !c.en).map((chat) => ({ chat, lang: "en" as const }))),
    ...(want === "en" ? [] : all.filter((c) => !c.hd).map((chat) => ({ chat, lang: "hd" as const }))),
  ];
  const todo = jobs.slice(0, count);
  const done: string[] = [];
  const failed: { slug: string; error: string }[] = [];
  const started = Date.now();

  for (const { chat, lang } of todo) {
    if (Date.now() - started > 240_000) break; // Vercel ki 300s limit se pehle ruko
    try {
      const tr = await translateChat(chat, lang);
      await (lang === "hd" ? saveTranslationHd : saveTranslation)(chat.slug, tr);
      done.push(`${lang}:${chat.slug}`);
    } catch (err) {
      failed.push({ slug: chat.slug, error: String(err instanceof Error ? err.message : err).slice(0, 200) });
      if (String(err).includes("SCHEMA")) break;
    }
    await sleep(Number(process.env.AI_DELAY_MS) || 3000); // Groq free limit
  }
  if (done.length) revalidateTag(CHATS_TAG, "max");
  const left = jobs.length - done.length;
  return Response.json({ translated: done.length, failed, left: Math.max(0, left), done });
}
