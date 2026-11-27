// Dono factory routes (history + trending) ka common code
import "server-only";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { runFactory } from "./factory";
import { CHATS_TAG } from "./store";

export function factoryHandler(kind: "history" | "trending" | "exam") {
  return async function GET(request: NextRequest) {
    // Sirf Vercel Cron (ya jiske paas CRON_SECRET hai) chala sake. Local dev mein chhoot.
    const isDev = process.env.NODE_ENV === "development";
    const secret = process.env.CRON_SECRET;
    if (!isDev && (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = request.nextUrl.searchParams;
    const dry = params.get("dry") === "1"; // ?dry=1 : bana ke dikhao, save mat karo
    const fallback = Number(kind === "history" ? process.env.HISTORY_PER_RUN : process.env.TRENDING_PER_RUN) || 3;
    const count = Math.min(Math.max(Number(params.get("count")) || fallback, 1), 6);

    try {
      const result = await runFactory(kind, { count, dry });
      if (!dry) revalidateTag(CHATS_TAG, "max"); // site pe naye chats dikhao
      return Response.json(result);
    } catch (err) {
      console.error(`[factory:${kind}]`, err);
      return Response.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
    }
  };
}
