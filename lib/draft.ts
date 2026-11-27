// User ke banaye chat ka "draft": editor (browser) aur server dono yahi rules use karte hain.
import { findBadWords, mask } from "./badwords";
import { categories, type Category, type Line, type Member } from "./chats";

export const MEMBER_COLORS = ["#B8480A", "#1F6FB2", "#8B3FA8", "#2E7D5B", "#C2412D", "#8A5300", "#3A4664", "#B0306A"];
export const LIMITS = { members: 8, lines: 40, msg: 280, name: 24, group: 60, hook: 120, note: 300 };

export type Draft = {
  group: string;
  hook: string;
  era: string;
  category: Category;
  members: { name: string; color: string }[];
  lines: Line[];
  note: string; // creator ka note / asli fact (optional)
  noteUrl: string; // source link (optional)
  remixOf?: string; // slug
  challenge: boolean;
};

export const emptyDraft = (): Draft => ({
  group: "",
  hook: "",
  era: "",
  category: "History",
  members: [],
  lines: [],
  note: "",
  noteUrl: "",
  challenge: false,
});

export function shortOf(name: string) {
  const letters = name.replace(/[^\p{Letter}\p{Number}]/gu, "");
  return (letters.slice(0, 2) || "??").toUpperCase();
}

const clean = (s: unknown, max: number) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export type Checked = {
  errors: string[];
  value?: { group: string; hook: string; era: string; category: Category; members: Member[]; lines: Line[]; note: string; noteUrl: string };
};

// Sab theek hai? Galat cheezein Hinglish mein batao, warna saaf-suthra data do
export function checkDraft(d: Draft): Checked {
  const errors: string[] = [];
  const group = clean(d.group, LIMITS.group);
  if (group.length < 2) errors.push("Group ka naam likho");

  const members: Member[] = [];
  const seen = new Set<string>();
  for (const m of (d.members ?? []).slice(0, LIMITS.members)) {
    const name = clean(m.name, LIMITS.name);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    members.push({ name, short: shortOf(name), color: MEMBER_COLORS[members.length % MEMBER_COLORS.length] });
  }
  if (members.length < 2) errors.push("Kam se kam 2 characters chahiye");
  const has = (n: string) => members.some((m) => m.name === n);

  const lines: Line[] = [];
  for (const l of (d.lines ?? []).slice(0, LIMITS.lines)) {
    if (l.kind === "msg") {
      const text = clean(l.text, LIMITS.msg);
      const from = clean(l.from, LIMITS.name);
      if (text && has(from)) lines.push({ kind: "msg", from, text });
    } else if (l.kind === "typing") {
      const from = clean(l.from, LIMITS.name);
      if (has(from)) lines.push({ kind: "typing", from });
    } else if (l.kind === "system" || l.kind === "time") {
      const text = clean(l.text, 80);
      if (text) lines.push({ kind: l.kind, text });
    }
  }
  if (lines.filter((l) => l.kind === "msg").length < 3) errors.push("Kam se kam 3 messages likho");

  let noteUrl = clean(d.noteUrl, 300);
  if (noteUrl && !/^https:\/\/[^\s]+\.[^\s]+/.test(noteUrl)) {
    errors.push("Source link https:// se shuru hona chahiye");
    noteUrl = "";
  }

  // Sirf ek rule: gaali / gande shabd nahi. (Aur privacy ke liye phone number / email nahi.)
  const allText = [group, d.hook, d.note, ...members.map((m) => m.name), ...lines.map((l) => ("text" in l ? l.text : ""))].join("\n");
  const bad = findBadWords(allText);
  if (bad.length) errors.push(`Gande shabd hatao: ${bad.slice(0, 5).map(mask).join(", ")}`);
  if (/(\+?91[\s-]?)?[6-9]\d{9}\b/.test(allText) || /[\w.+-]+@[\w-]+\.[\w.]+/.test(allText)) errors.push("Phone number ya email mat daalo (privacy)");

  const firstMsg = lines.find((l) => l.kind === "msg");
  const value = {
    group,
    hook: clean(d.hook, LIMITS.hook) || (firstMsg && "text" in firstMsg ? firstMsg.text.slice(0, LIMITS.hook) : group),
    era: clean(d.era, 12) || "Aaj",
    category: (categories as readonly string[]).includes(d.category) ? d.category : "History",
    members,
    lines,
    note: clean(d.note, LIMITS.note),
    noteUrl,
  };
  return errors.length ? { errors } : { errors, value };
}

// @naam ke rules: 3-20 chhote akshar, number, _
export function checkName(raw: string): { name?: string; error?: string } {
  const name = raw.trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(name)) return { error: "3-20 akshar: a-z, 0-9 ya _ (space nahi)" };
  if (/(admin|chatitihaas|chat_itihaas|official|moderator|support)/.test(name)) return { error: "Ye naam nahi le sakte" };
  if (findBadWords(name.replace(/_/g, " ")).length) return { error: "Thoda tameez wala naam rakho 😅" };
  return { name };
}
