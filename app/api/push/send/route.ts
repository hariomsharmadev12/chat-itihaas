// 🔔 Roz shaam (Vercel Cron): sabko aaj ka Asli Fact ka notification
import type { NextRequest } from "next/server";
import { localize } from "@/lib/chats";
import { sendToAll } from "@/lib/push";
import { getFeaturedChat } from "@/lib/store";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const isDev = process.env.NODE_ENV === "development";
  const secret = process.env.CRON_SECRET;
  if (!isDev && (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const chat = await getFeaturedChat();
    const url = `/chat/${chat.slug}`;
    const result = await sendToAll((lang) => {
      const c = lang === "en" || lang === "hd" ? localize(chat, lang) : chat;
      const hook = c.hook || c.group;
      if (lang === "en") return { title: "📜 Today's real fact is here!", body: `${hook} 😂 Read it and keep your 🔥 streak.`, url };
      if (lang === "hd") return { title: "📜 आज का असली तथ्य आ गया!", body: `${hook} 😂 पढ़ो और 🔥 स्ट्रीक बचाओ।`, url };
      return { title: "📜 Aaj ka Asli Fact aa gaya!", body: `${hook} 😂 Padho aur 🔥 streak bachao.`, url };
    });
    return Response.json(result);
  } catch (err) {
    console.error("[push:send]", err);
    return Response.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
