// Users ke chats: AI se draft likhwana (post pe koi AI check nahi, sirf gaali filter: lib/badwords.ts)
import "server-only";
import { askJson } from "./ai";
import { categories, seedChats, type Chat, type Line } from "./chats";
import { LIMITS, MEMBER_COLORS, type Draft } from "./draft";

// ---------------- AI se chat likhwao ----------------

const example = (() => {
  const c = seedChats.find((x) => x.slug === "pluto-ko-nikala")!;
  return JSON.stringify({ group: c.group, hook: c.hook, era: c.era, category: c.category, members: c.members.map((m) => m.name), lines: c.lines });
})();

type AiDraft = { group: string; hook: string; era: string; category: string; members: string[]; lines: Line[] };

export async function aiWriteDraft(input: { scene: string; characters: string; base?: Chat }): Promise<Draft> {
  const remix = input.base
    ? `\n\nREMIX: Ye chat pehle se hai. Isi ko user ke scene ke hisaab se aage badhao ya naya twist do (copy mat karo):\n${JSON.stringify({ group: input.base.group, lines: input.base.lines.slice(0, 14) })}`
    : "";
  const res = await askJson<AiDraft>({
    temperature: 0.9,
    system: `Tum "Chat Itihaas" ke comedy writer ho. User ek scene deta hai, tum use FUNNY WhatsApp group chat mein badalte ho.

RULES:
- Hinglish (Roman script), dosto wali boli. Har message 1-2 chhoti line. 8 se 14 lines.
- Pehla message hi hook ho. Aakhri line sabse tez punchline (koi "Punchline:" label nahi).
- Kam se kam ek system twist: "X left the group", "X ne group ka naam badla", "X removed Y".
- Characters user ke diye hue lo. Agar koi ZINDA asli insaan (actor, neta, khiladi, CEO, influencer) ho toh uski jagah uski cheez/role lo (jaise "Bat", "Fans", "Phone").
- Smart roast, gaali nahi. Dharm, jaati, gender, body, maut, haadse pe mazaak nahi. Politics nahi.
- Emoji kam: 3-5 poore chat mein.

FORMAT (sirf JSON):
{"group":"naam + 1 emoji","hook":"12 shabd tak","era":"saal ya daur","category":"${categories.join(" | ")}","members":["naam1","naam2"],
 "lines":[{"kind":"msg","from":"naam1","text":"..."},{"kind":"system","text":"..."},{"kind":"typing","from":"naam2"},{"kind":"time","text":"2 ghante baad"}]}

EXAMPLE (aisa tight likho):
${example}`,
    user: `SCENE: ${input.scene.slice(0, 600)}\nCHARACTERS: ${input.characters.slice(0, 200) || "khud chuno (scene ke hisaab se)"}${remix}`,
  });

  const names = [...new Set((res.members ?? []).map((n) => String(n).trim().slice(0, LIMITS.name)).filter(Boolean))].slice(0, LIMITS.members);
  const lines: Line[] = [];
  for (const l of (res.lines ?? []).slice(0, LIMITS.lines)) {
    const from = "from" in l ? String(l.from ?? "").trim().slice(0, LIMITS.name) : "";
    if ((l.kind === "msg" || l.kind === "typing") && from && !names.includes(from) && names.length < LIMITS.members) names.push(from);
    if (l.kind === "msg" && from && l.text) lines.push({ kind: "msg", from, text: String(l.text).slice(0, LIMITS.msg) });
    else if (l.kind === "typing" && from) lines.push({ kind: "typing", from });
    else if ((l.kind === "system" || l.kind === "time") && "text" in l && l.text) lines.push({ kind: l.kind, text: String(l.text).slice(0, 80) });
  }
  if (lines.filter((l) => l.kind === "msg").length < 3) throw new Error("AI ka chat adhoora aaya, dobara try karo");

  return {
    group: String(res.group ?? "").slice(0, LIMITS.group),
    hook: String(res.hook ?? "").slice(0, LIMITS.hook),
    era: String(res.era ?? "").slice(0, 12),
    category: (categories as readonly string[]).includes(res.category) ? (res.category as Draft["category"]) : "History",
    members: names.map((name, i) => ({ name, color: MEMBER_COLORS[i % MEMBER_COLORS.length] })),
    lines,
    note: "",
    noteUrl: "",
    challenge: false,
  };
}
