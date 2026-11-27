// 🤖 Character se baat: ek message bhejo, character ka jawab lo
import type { NextRequest } from "next/server";
import { findBadWords } from "@/lib/badwords";
import { characterById } from "@/lib/characters";
import { dbWritable, takeLimitDb } from "@/lib/db";
import { deviceId, istDay } from "@/lib/me";
import { talkReply, type TalkLang, type TalkMsg } from "@/lib/talk";
import { createHash } from "node:crypto";

export const maxDuration = 60;
const PER_DAY = Number(process.env.TALK_PER_DAY) || 40;

const say = (lang: TalkLang, hi: string, en: string, hd: string) => (lang === "en" ? en : lang === "hd" ? hd : hi);

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; lang?: unknown; messages?: unknown } | null;
  const c = typeof body?.id === "string" ? characterById(body.id) : undefined;
  const lang: TalkLang = body?.lang === "hi" || body?.lang === "hd" ? body.lang : "en";
  const raw = Array.isArray(body?.messages) ? body.messages : [];
  const messages: TalkMsg[] = raw
    .filter((m): m is TalkMsg => !!m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim().length > 0)
    .slice(-12)
    .map((m) => ({ role: m.role, text: m.text.trim().slice(0, m.role === "user" ? 300 : 700) }));
  if (!c || messages.length === 0 || messages[messages.length - 1].role !== "user") return Response.json({ error: "Galat request" }, { status: 400 });

  // Gaali/gande shabd: AI tak bhejte hi nahi
  if (findBadWords(messages[messages.length - 1].text).length) {
    return Response.json({
      reply: say(lang, "Arre arre, itihaas mein bhi aisi bhasha allowed nahi thi 😅 Kuch aur poochho!", "Whoa, even history didn't allow that kind of language 😅 Ask me something else!", "अरे अरे, इतिहास में भी ऐसी भाषा की इजाज़त नहीं थी 😅 कुछ और पूछो!"),
    });
  }

  // Din ki limit (Groq ki free limit bachane ke liye)
  if (dbWritable) {
    try {
      const device = (await deviceId({ create: true }))!;
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
      const ipKey = createHash("sha256").update(`talk-ip:${ip}`).digest("hex").slice(0, 32);
      const [mine, net] = await Promise.all([takeLimitDb(`talk:${device}`, istDay(), PER_DAY), takeLimitDb(`talk-ip:${ipKey}`, istDay(), PER_DAY * 4)]);
      if (!mine || !net)
        return Response.json({
          error: say(lang, `Aaj ke ${PER_DAY} message ho gaye. ${c.name} kal phir milenge 👋`, `That's today's ${PER_DAY} messages. ${c.name} will be back tomorrow 👋`, `आज के ${PER_DAY} मैसेज हो गए। ${c.hd} कल फिर मिलेंगे 👋`),
          limit: true,
        });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      console.error("[talk] limit", msg);
      if (msg.startsWith("SCHEMA: ")) return Response.json({ error: msg.slice(8) }, { status: 500 });
    }
  }

  try {
    const reply = await talkReply(c, lang, messages);
    if (!reply) throw new Error("empty");
    return Response.json({ reply });
  } catch (err) {
    console.error("[talk]", err instanceof Error ? err.message : err);
    return Response.json({ error: say(lang, `${c.name} abhi busy hain, 1 minute baad try karo`, `${c.name} is busy right now, try again in a minute`, `${c.hd} अभी व्यस्त हैं, 1 मिनट बाद कोशिश करो`) }, { status: 503 });
  }
}
