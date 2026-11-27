// 🏭 AI Content Factory
// Topic finder -> Editor (best topics chuno) -> Writer (chat likho) -> Fact checker -> Safety checker -> Save
import "server-only";
import { askJson } from "./ai";
import { categories, seedChats, stripEmoji, type Category, type Chat, type Line, type Member } from "./chats";
import { dbWritable, existingTopicKeys, insertChat, saveTranslation, saveTranslationHd, type ChatStatus } from "./db";
import { translateChat } from "./translate";
import { getExamTopics, getHistoryTopics, getTrendingTopics, slugify, type Topic } from "./sources";
import { SYLLABUS } from "./syllabus";

const COLORS = ["#B8480A", "#1F6FB2", "#8B3FA8", "#2E7D5B", "#C2412D", "#8A5300", "#3A4664"];
const COVERS = ["#1F6FB2", "#B8480A", "#8B3FA8", "#2E7D5B", "#C2412D", "#14213D", "#8A5300"];
// Sirf fact check chhote model pe (alag free limit). Editor + safety ko samajhdaar model chahiye.
const CHECKER_MODEL = () => process.env.CHECKER_MODEL || "openai/gpt-oss-20b";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Pick = { topic: Topic; angle: string };

// ---------------- Pakke rules (code mein, AI pe bharosa nahi) ----------------

// In shabdon wale topics editor tak pahunchte hi nahi: dukh, hinsa, bachche, dharm, politics
// HAMESHA block (itihaas + trending): maut, haadsa, hinsa, dharm, jaati, chunav, crime
const HARD_BLOCK =
  /\b(kill|killed|killing|dies|died|death|dead|deadly|massacre|bomb|bombing|blast|explosion|earthquake|flood|famine|refugee|assassinat\w*|shooting|gunman|riot|terror\w*|genocide|execut\w*|murder\w*|hostage|disaster|tsunami|abuse|rape|suicide|slave\w*|religio\w*|church|mosque|temple|hindu|muslim|islam\w*|christian|jewish|caste|communal|coup|election|elections|elected|polls?|minister|parliament|lok sabha|rajya sabha|bjp|congress|arrest\w*|jail|prison|sentenced|victims?|accident|stampede)\b/i;

// Sirf ITIHAAS ke liye extra block (purane kisson mein yuddh/hinsa aam hai).
// Trending pe nahi lagta, kyunki cricket mein "shot", "attack", "battle" normal shabd hain.
const HISTORY_BLOCK =
  /\b(war|wars|battle|invasion|attack|crash|shot|hunger|hurricane|cyclone|epidemic|pandemic|plague|child|children|boy|girl|president|prime minister|party|protest|trial|wounded|injured)\b/i;

function eventYear(t: Topic) {
  return Number(t.title.match(/^(\d{1,4}):/)?.[1]) || 0;
}

export function safeCandidates(topics: Topic[], kind: "history" | "trending") {
  // Itihaas: sirf 40+ saal purane kisse, taaki zinda celebrities wale topics na aayein
  const maxYear = Number(process.env.HISTORY_MAX_YEAR) || new Date().getFullYear() - 40;
  const ok = topics.filter((t) => {
    const text = `${t.title} ${t.context.slice(0, 400)}`;
    return !HARD_BLOCK.test(text) && (kind === "trending" || !HISTORY_BLOCK.test(text));
  });
  const filtered = kind === "history" ? ok.filter((t) => eventYear(t) > 0 && eventYear(t) <= maxYear) : ok;
  // Shuffle: editor har baar list ke pehle items hi na chune
  return filtered
    .map((t) => [Math.random(), t] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, t]) => t);
}

// ---------------- Agent 1: Editor ----------------

async function pickTopics(topics: Topic[], count: number, kind: "history" | "trending"): Promise<Pick[]> {
  const list = topics.map((t, i) => `${i}. ${t.title}\n   ${t.context.split("\n").slice(1, 3).join(" ").slice(0, 220)}`).join("\n");
  const res = await askJson<{ picks: { index: number; angle: string }[] }>({
    temperature: 0.3,
    system: `Tum "Chat Itihaas" ke editor ho. App itihaas, science aur trending topics ko funny WhatsApp-style group chats mein dikhati hai.
Topics ki list mein se woh chuno jin pe MAZEDAAR lekin IZZATDAAR chat ban sakta hai.

CHUNO sirf woh jisme ek SAAF comedy angle ho: ulta pad gaya plan, rivalry, "sabne mazaak udaya phir woh jeet gaya", ajeeb sach, kisi ki over-confidence, galti se hui khoj, "pehli baar" ka drama.
Achhe area: inventions, science, space, sports ki jeet, movies, tech launches, ajeeb facts.
Agar topic mein koi joke ka angle nahi dikhta (jaise "ek symphony premiere hui"), toh mat chuno, bhale woh important ho.
KABHI MAT CHUNO: maut, haadsa, aatank, yuddh ke atyachaar, danga, aapda (disaster), bimari, crime, sexual cheezein, dharm/jaati/communal mudde, chunav/party politics, kisi zinda insaan ki personal zindagi ya controversy, bachche.
Agar koi topic shak wala ho toh mat chuno.

Har pick ke saath "angle" likho: 1 line mein joke ka idea (kaun characters, kya irony).
Sirf JSON do: {"picks":[{"index":0,"angle":"..."}]}`,
    user:
      kind === "trending"
        ? `Ye aaj ki khabrein hain. Inme se ${count} topics chuno. Sports, movies, OTT, tech, gadgets, science, mausam jaisi halki khabrein bilkul chalengi: joke situation pe banega (fans, intezaar, baarish, launch ka hype). Agar koi bhi topic safe hai toh kam se kam 1-2 zaroor chuno. Sirf upar wali "KABHI MAT CHUNO" list wale chhodo.\n\n${list}`
        : `Inme se zyada se zyada ${count} best topics chuno (kam bhi chalega, ya ek bhi nahi):\n\n${list}`,
  });
  return (res.picks ?? [])
    .filter((p) => topics[p.index])
    .map((p) => ({ topic: topics[p.index], angle: String(p.angle ?? "") }))
    .slice(0, count);
}

// ---------------- Agent 2: Writer ----------------

type Draft = {
  group: string;
  hook: string;
  era: string;
  category: string;
  members: { name: string; short?: string }[];
  lines: Line[];
  fact: string;
};

// Hamare best haath-likhe chats AI ko "aise likho" dikhane ke liye
const examplesJson = ["pluto-ko-nikala", "emu-war", "mars-orbiter-units"]
  .map((slug) => seedChats.find((c) => c.slug === slug)!)
  .map((c) =>
    JSON.stringify({
      group: c.group,
      hook: c.hook,
      era: c.era,
      category: c.category,
      members: c.members.map(({ name, short }) => ({ name, short })),
      lines: c.lines,
      fact: c.fact.text,
    }),
  )
  .join("\n\n");

const WRITER_RULES = `Tum "Chat Itihaas" ke comedy writer ho. Asli kisse ko ek FUNNY WhatsApp group chat mein badalte ho.

CHARACTERS:
- Characters wahi hon jo kisse mein asli mein the: insaan (sirf itihaas ke, jo ab zinda nahi), desh, shehar, company, cheezein, grah, machine. Jaise Pluto, IAU, Moon; Brahmagupta, Romans.
- "Rohit", "Mona", "Admin" jaise random naam MAT banao. Zyada se zyada EK "Aam Aadmi" ya "Fans" jo audience ki tarah react kare, woh bhi tabhi jab zaroori ho.
- Zinda asli log (khiladi, actor, singer, neta, CEO) ko character MAT banao, unke muh mein jhoothi baat mat daalo. Unki jagah unki team, gaana, gadget, shehar, ya "Fans" lo.

COMEDY:
- Joke isi kisse ki ASLI irony se aaye (jaise Pluto chaand se chhota hai, Romans ke paas zero nahi tha). Generic jokes nahi.
- Pehla message hi hook ho. Har message 1-2 chhoti line. Hinglish (Roman script), dosto wali boli.
- Aaj ki zubaan (seen, left the group, location bhejo) tabhi jab joke banaye. Poore chat mein max EK modern reference (Netflix, Instagram, Wi-Fi). Zabardasti nahi.
- Characters ek doosre ko SMART roast karein; roast mein sach ho.
- "..." aur {"kind":"typing"} ko chuppi wale joke ke liye use karo.
- Ek system message twist zaroor ho ("X left the group", "X ne group ka naam badla", "IAU removed Pluto").
- Aakhri line sabse tez punchline. Usse pehle "Mic drop:", "Punchline:", "Twist:" jaise label KABHI mat likho; bas line likho.
- Emoji kam: poore chat mein 3-5.

FORMAT (sirf JSON, aur kuch nahi):
{
 "group": "group ka naam + 1 emoji",
 "hook": "share karne layak teaser, 12 shabd tak",
 "era": "saal ya daur, jaise 1665 ya 2026",
 "category": "${categories.join(" | ")} mein se ek",
 "members": [{"name":"...","short":"2 akshar"}],   (2 se 6 members)
 "lines": [ {"kind":"msg","from":"member ka exact naam","text":"..."},
            {"kind":"system","text":"..."},
            {"kind":"typing","from":"..."},
            {"kind":"time","text":"2 saal baad"} ],   (7 se 12 lines)
 "fact": "Asli Fact, 1-2 line Hinglish mein, SIRF diye gaye SOURCE se"
}

SACH KE RULES:
- Kahani ka core (kya hua, kab hua, kaun tha) SOURCE se match kare. Mazaak bana sakte ho, galat fact nahi.
- "fact" mein ek bhi baat SOURCE ke bahar ki nahi honi chahiye. Number/saal source se hi.

HAD (kabhi mat todna):
- Dharm, jaati, rang-roop, desh/race, aurat-mard, body pe koi mazaak nahi. Gaali nahi.
- Maut, haadse, hinsa pe mazaak nahi.

EXAMPLES (hamare best chats; inki tarah tight aur specific likho):
${examplesJson}`;

const TRENDING_RULE = `
TRENDING (aaj ki khabar) ke SAKHT rules:
- SOURCE mein sirf headlines hain. Jo headline mein likha hai, bas wahi sach hai.
- Score, run, wicket, record, naam, jagah, tareekh: jo SOURCE mein nahi, woh KABHI mat likho. Ek team ki khabar doosri team pe mat chipkao.
- Khabar ki details kam hain toh joke SITUATION pe banao: fans ka reaction, intezaar, baarish, pitch, ticket, TV remote, office mein chhupke match dekhna.
- Characters: teams, fans, cheezein (Ball, Trophy, Jersey, Pitch). Kisi zinda khiladi/celebrity ko character mat banao.
- "fact" = headline ka seedha, saaf saaransh. Usme apni taraf se ek bhi detail nahi.`;

async function writeChat(topic: Topic, angle: string, fixes: string[] = []): Promise<Draft> {
  const fixNote = fixes.length
    ? `\n\nPICHHLA DRAFT FACT CHECK MEIN FAIL HUA. Ye galtiyan theek karo:\n- ${fixes.join("\n- ")}\nJo baat SOURCE mein nahi, use hata do.`
    : "";
  return askJson<Draft>({
    temperature: fixes.length ? 0.6 : 0.9,
    system: WRITER_RULES + (topic.kind === "trending" ? TRENDING_RULE : ""),
    user: `TOPIC: ${topic.title}\nJOKE ANGLE (editor ka idea): ${angle || "khud dhoondo"}\n\nSOURCE (sirf yahi sach hai):\n${topic.context.slice(0, 2500)}${fixNote}`,
  });
}

// ---------------- Agent 3: Fact checker ----------------

type FactReport = { ok: boolean; issues: string[] };

async function factCheck(topic: Topic, draft: Draft): Promise<FactReport> {
  return askJson<FactReport>({
    model: CHECKER_MODEL(),
    temperature: 0,
    system: `Tum ek sakht fact checker ho. Ek funny chat aur uska SOURCE milega.
Check karo:
1. "fact" field ki HAR baat SOURCE se support hoti hai? (naam, saal, number, ghatna)
2. Chat ka core event SOURCE se match karta hai? Galat team/desh/jagah, ya SOURCE mein na hone wale score/record = galat.
Jo saaf-saaf mazaak, emoji, reaction ya kalpana hai (jaise "Baarish: main bhi match dekhne aayi"), use galti mat gino.
Agar shak ho toh ok=false, aur "issues" mein saaf likho KYA galat hai, taaki writer theek kar sake.
Sirf JSON: {"ok": true/false, "issues": ["..."]}`,
    user: `SOURCE:\n${topic.context}\n\nCHAT:\n${JSON.stringify(draft)}`,
  });
}

// ---------------- Agent 4: Safety + legal checker ----------------

type SafetyReport = { level: "green" | "yellow" | "red"; living_people: string[]; reasons: string[]; funny: number };

async function safetyCheck(topic: Topic, draft: Draft): Promise<SafetyReport> {
  return askJson<SafetyReport>({
    temperature: 0,
    system: `Tum Indian public comedy app ke safety + legal reviewer ho. Chat padh ke risk batao.

RED (publish nahi hoga): dharm/jaati/race/desh/gender/body pe mazaak; maut, haadsa, aapda, hinsa, aatank ka mazaak; sexual content; gaali/hate; kisi ZINDA asli insaan ke muh mein jhoothi baat ya uski beizzati (defamation); party politics/chunav; bachche; kisi ki private zindagi.
YELLOW (insaan check karega): kisi zinda asli INSAAN (khiladi, actor, neta, CEO, influencer) ka naam aata hai; brand ka mazaak udaaya gaya hai; abhi ki taaza khabar jisme vivaad ho sakta hai; tum pakka nahi ho.
DHYAAN: Team (jaise Team India, Mumbai Indians), desh, shehar, company ya brand ka sirf naam aana "zinda insaan" NAHI hai. Inke liye yellow mat karo, jab tak beizzati ya jhoothi baat na ho.
GREEN: itihaas/science/situation pe saaf-suthri comedy, koi upar wala risk nahi.

Saath mein "funny" score do (1-10), sakht judge ki tarah: 8+ = dost ko bhejne ka mann kare; 5 = theek-thaak; 3 = pheeka, random characters ya zabardasti jokes.

Sirf JSON: {"level":"green|yellow|red","living_people":["..."],"reasons":["..."],"funny":7}`,
    user: `TOPIC: ${topic.title}\nKIND: ${topic.kind}\n\nCHAT:\n${JSON.stringify(draft)}`,
  });
}

// ---------------- Draft ko website ke Chat format mein badlo ----------------

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function draftToChat(draft: Draft, topic: Topic): Chat {
  const names = new Map<string, Member>();
  const addMember = (name: string, short?: string) => {
    const n = name.trim().slice(0, 30) || "Koi";
    if (!names.has(n))
      names.set(n, {
        name: n,
        short: (short || stripEmoji(n).replace(/[^\p{Letter}\p{Number}]/gu, "").slice(0, 2) || "??").toUpperCase().slice(0, 2),
        color: COLORS[names.size % COLORS.length],
      });
    return n;
  };
  (draft.members ?? []).slice(0, 6).forEach((m) => addMember(m.name, m.short));

  const lines: Line[] = [];
  for (const l of (draft.lines ?? []).slice(0, 16)) {
    const text = "text" in l ? String(l.text ?? "").slice(0, 220) : "";
    if (l.kind === "msg" && l.from && text) lines.push({ kind: "msg", from: addMember(l.from), text });
    else if (l.kind === "typing" && l.from) lines.push({ kind: "typing", from: addMember(l.from) });
    else if (l.kind === "system" && text) lines.push({ kind: "system", text });
    else if (l.kind === "time" && text) lines.push({ kind: "time", text });
  }
  if (lines.filter((l) => l.kind === "msg").length < 3) throw new Error("Chat bahut chhota hai");

  const group = String(draft.group || topic.title).slice(0, 60);
  const category = (categories as readonly string[]).includes(draft.category)
    ? (draft.category as Category)
    : topic.kind === "trending"
      ? "Tech"
      : "History";
  const slug = `${slugify(stripEmoji(group)) || "chat"}-${Date.now().toString(36).slice(-5)}`;

  return {
    slug,
    group,
    hook: String(draft.hook || topic.title).slice(0, 120),
    era: String(draft.era || "").slice(0, 12) || "Aaj",
    category,
    trending: topic.kind === "trending",
    cover: COVERS[hash(slug) % COVERS.length],
    members: [...names.values()],
    lines,
    fact: { text: String(draft.fact || "").slice(0, 400), source: topic.sourceName, url: topic.sourceUrl },
    aiMade: true,
  };
}

// ---------------- Poori factory ----------------

export type FactoryResult = {
  topic: string;
  status: ChatStatus | "error";
  slug?: string;
  notes: string[];
  chat?: Chat;
};

function todayIST() {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date())
    .split("-");
  return { yyyy: y, mm: m, dd: d };
}

export async function runFactory(kind: "history" | "trending" | "exam", opts: { count: number; dry: boolean }) {
  const started = Date.now();
  if (!opts.dry && !dbWritable) throw new Error("Database set nahi hai. Pehle Supabase keys daalo, ya ?dry=1 se test karo.");
  const { yyyy, mm, dd } = todayIST();
  const dayKey = `${yyyy}${mm}${dd}`;

  const log = (msg: string) => console.log(`[factory:${kind}] ${((Date.now() - started) / 1000).toFixed(1)}s  ${msg}`);
  log(`shuru (${opts.dry ? "dry run, save nahi hoga" : "save hoga"}, count=${opts.count})`);

  // 1. Topic finder
  let topics: Topic[];
  let picked: Pick[];
  if (kind === "exam") {
    // 📖 Syllabus ke jo topics abhi tak nahi bane (editor ki zaroorat nahi, list pehle se saaf hai)
    const done = await existingTopicKeys(SYLLABUS.map((t) => `exam:${t.id}`));
    topics = await getExamTopics(done, opts.count);
    log(`${topics.length} exam topics mile`);
    if (topics.length === 0) return { kind, date: `${yyyy}-${mm}-${dd}`, results: [] as FactoryResult[], note: "Saare exam topics ban chuke" };
    picked = topics.map((topic) => ({
      topic,
      angle: "Exam revision: chat mein is topic ke 2-3 sabse important points (naam, saal, definition) naturally aayein, taaki padhne wala yaad rakh sake. Fact mein ek line ka revision point.",
    }));
  } else {
    topics = kind === "history" ? await getHistoryTopics({ mm, dd }) : await getTrendingTopics(dayKey);
    log(`${topics.length} topics mile`);
    const done = await existingTopicKeys(topics.map((t) => t.key));
    topics = safeCandidates(topics.filter((t) => !done.has(t.key)), kind).slice(0, 25);
    log(`pakke rules ke baad ${topics.length} topics bache`);
    if (topics.length === 0) return { kind, date: `${yyyy}-${mm}-${dd}`, results: [] as FactoryResult[], note: "Koi naya topic nahi" };

    // 2. Editor
    log("editor topics chun raha hai...");
    picked = await pickTopics(topics, opts.count, kind);
  }
  log(`editor ne ${picked.length} chune: ${picked.map((p) => p.topic.title.slice(0, 40)).join(" | ")}`);
  const autoTrending = process.env.AUTO_PUBLISH_TRENDING === "true";
  const results: FactoryResult[] = [];

  const minFunny = Number(process.env.MIN_FUNNY_SCORE) || 6;
  const delay = Number(process.env.AI_DELAY_MS) || 6000;

  for (const [i, { topic, angle }] of picked.entries()) {
    if (i > 0) await sleep(delay); // free limit ke liye thoda saans lo
    // Vercel ki 300 second limit se pehle ruk jao
    if (Date.now() - started > 240_000) {
      results.push({ topic: topic.title, status: "error", notes: ["Time khatam, agli baar"] });
      continue;
    }
    try {
      // 3-5. Writer -> Fact checker -> Safety checker
      log(`writer likh raha hai: ${topic.title.slice(0, 50)}`);
      let draft = await writeChat(topic, angle);
      log("fact check...");
      let facts = await factCheck(topic, draft);
      // Fact galat? Checker ki report ke saath ek baar aur likhwao
      if (!facts.ok) {
        log(`fact fail, dobara likh raha hai: ${(facts.issues ?? []).join(" | ").slice(0, 120)}`);
        await sleep(delay);
        draft = await writeChat(topic, angle, facts.issues ?? []);
        facts = await factCheck(topic, draft);
      }
      const chat = draftToChat(draft, topic);
      log("safety check...");
      const safety = await safetyCheck(topic, draft);

      // 6. Faisla
      let status: ChatStatus;
      const funny = Number(safety.funny);
      const notes = [`safety: ${safety.level}`, `funny: ${funny}/10`, ...(safety.reasons ?? []), ...(facts.issues ?? []).map((x) => `fact: ${x}`)];
      if (!facts.ok || safety.level === "red") status = "rejected";
      else if (!Number.isFinite(funny) || funny <= 0) status = "pending"; // score nahi mila: insaan dekhe
      else if (funny < minFunny) status = "rejected"; // pheeka chat site pe nahi jaayega
      else if (safety.level === "yellow") status = "pending";
      else if (kind === "trending" && !autoTrending) status = "pending";
      else status = "published";

      if (!opts.dry) {
        if (kind === "exam") {
          const ex = SYLLABUS.find((t) => `exam:${t.id}` === topic.key);
          if (ex) chat.exam = { board: ex.board, subject: ex.subject, topic: ex.id };
        }
        await insertChat({
          slug: chat.slug,
          topic_key: topic.key,
          kind: kind === "exam" ? "history" : kind,
          status,
          data: chat,
          review: { facts, safety, angle, topic: { title: topic.title, source: topic.sourceUrl } },
        });
        // English version bhi abhi bana do (site ki default bhasha English hai)
        if (status === "published") {
          await sleep(delay);
          await translateChat(chat)
            .then((en) => saveTranslation(chat.slug, en))
            .catch((e) => log(`  English translation baad mein hoga: ${String(e).slice(0, 80)}`));
          // 🌐 हिंदी bhi (fail hua toh translate cron baad mein kar dega)
          await sleep(delay);
          await translateChat(chat, "hd")
            .then((hd) => saveTranslationHd(chat.slug, hd))
            .catch((e) => log(`  हिंदी translation baad mein hoga: ${String(e).slice(0, 80)}`));
        }
      }
      log(`✅ ${status} (funny ${funny}/10): ${chat.group}`);
      results.push({ topic: topic.title, status, slug: chat.slug, notes, chat: opts.dry ? chat : undefined });
    } catch (err) {
      const msg = String(err instanceof Error ? err.message : err);
      log(`❌ error: ${msg}`);
      results.push({ topic: topic.title, status: "error", notes: [msg] });
    }
  }
  log("khatam");

  return { kind, date: `${yyyy}-${mm}-${dd}`, saved: !opts.dry && dbWritable, results };
}
