"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { aiDraft, claimName, getMe, postChat, type PostResult } from "@/app/actions";
import type { Challenge } from "@/lib/challenges";
import { categories, type Chat, type Line } from "@/lib/chats";
import { checkDraft, emptyDraft, LIMITS, MEMBER_COLORS, shortOf, type Draft } from "@/lib/draft";
import ChatLine, { FactCard } from "./ChatLine";
import { CollabBar, useCollab } from "./collab";
import DraftsPanel from "./DraftsPanel";
import { L, useMsg, useT } from "./lang";
import { ME_KEY, useLocal, writeLocal } from "./local";

const DRAFT_KEY = "ci:draft";

export type RemixBase = Pick<Chat, "slug" | "group" | "era" | "category" | "members" | "lines">;

// ✍️ Chat Banao: khud likho ya AI se likhwao, phir post karo.
export default function ChatEditor({
  remix,
  challenge,
  joinChallenge,
  collabId,
  idea,
}: {
  remix?: RemixBase;
  challenge: Challenge;
  joinChallenge: boolean;
  collabId?: string;
  idea?: string; // 📅 "Aaj ke din" se: AI wale box mein pehle se scene
}) {
  const [draft, setDraft] = useState<Draft>(() =>
    remix
      ? {
          ...emptyDraft(),
          group: `${remix.group} (Remix)`.slice(0, LIMITS.group),
          era: remix.era,
          category: remix.category,
          members: remix.members.map((m, i) => ({ name: m.name, color: MEMBER_COLORS[i % MEMBER_COLORS.length] })),
          lines: remix.lines,
          remixOf: remix.slug,
          challenge: joinChallenge,
        }
      : { ...emptyDraft(), challenge: joinChallenge },
  );
  const [mode, setMode] = useState<"khud" | "ai">(remix || collabId ? "khud" : "ai");
  const [result, setResult] = useState<PostResult | null>(null);
  const [posting, setPosting] = useState(false);
  const [tried, setTried] = useState(false);
  const [toast, setToast] = useState("");
  const [savedDraft] = useLocal(DRAFT_KEY);
  const [name] = useLocal(ME_KEY);
  const t = useT();
  const tm = useMsg();
  const collab = useCollab(collabId, draft, setDraft);
  const [scheduleOn, setScheduleOn] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");

  // Server se apna @naam lao (naye browser mein)
  useEffect(() => {
    if (name) return;
    getMe().then((r) => r.name && writeLocal(ME_KEY, r.name));
  }, [name]);

  // Draft browser mein save hota rahe (galti se tab band ho jaaye toh)
  useEffect(() => {
    if (!draft.lines.length && !draft.members.length) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // koi baat nahi
    }
  }, [draft]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };
  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const checked = useMemo(() => checkDraft(draft), [draft]);
  const empty = !draft.lines.length && !draft.members.length && !draft.group;
  const canRestore = empty && !remix && savedDraft.length > 20;

  async function post() {
    setTried(true);
    if (!checked.value || !name) return;
    setPosting(true);
    try {
      const publishAt = scheduleOn && scheduleAt ? new Date(scheduleAt).toISOString() : undefined;
      const res = await postChat(draft, { publishAt, collabId });
      setResult(res);
      if (res.status === "published" || res.status === "pending") localStorage.removeItem(DRAFT_KEY);
    } catch {
      setResult({ status: "error", reasons: [t("Kuch gadbad hui, dobara try karo", "Something went wrong, try again")] });
    }
    setPosting(false);
  }

  if (result && (result.status === "published" || result.status === "pending")) {
    return <Posted result={result} group={draft.group} onNew={() => { setResult(null); setTried(false); setDraft({ ...emptyDraft() }); setMode("ai"); }} />;
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-[max(env(safe-area-inset-top),20px)] pb-10 lg:px-10 lg:py-10">
      <header>
        <h1 className="font-display text-[28px] leading-none font-extrabold lg:text-5xl">
          <L hi="Chat banao ✍️" en="Create a chat ✍️" />
        </h1>
        <p className="mt-2 text-white/70">
          <L hi="Apna funny group chat likho, sab ki feed mein jaayega. Bas gaali aur gande shabd nahi 🙏" en="Write your own funny group chat and it goes to everyone's feed. Just no abuse or dirty words 🙏" />
        </p>
      </header>

      {!name && <NamePicker />}

      {name && <CollabBar id={collabId} draft={draft} name={name} state={collab} />}

      {remix && (
        <p className="glass rounded-2xl px-4 py-3 text-sm">
          🔁 <b><L hi="Remix" en="Remix" />:</b> {remix.group}. <L hi="Lines badlo, twist jodo, apna bana do." en="Change lines, add a twist, make it yours." />
        </p>
      )}

      <ChallengeCard challenge={challenge} on={draft.challenge} onToggle={(v) => update({ challenge: v })} onUse={() => { setMode("ai"); update({ challenge: true }); }} />

      {canRestore && (
        <button
          type="button"
          onClick={() => {
            try {
              setDraft({ ...emptyDraft(), ...JSON.parse(savedDraft) });
              setMode("khud");
            } catch {
              localStorage.removeItem(DRAFT_KEY);
            }
          }}
          className="glass self-start rounded-2xl px-4 py-3 text-left text-sm hover:bg-white/10"
        >
          📝 <L hi="Pichhla adhoora chat mila." en="Found your unfinished chat." /> <span className="font-semibold text-gold"><L hi="Wapas laao →" en="Restore →" /></span>
        </button>
      )}

      <div role="tablist" aria-label={t("Kaise banana hai", "How to create")} className="flex gap-2 self-start rounded-2xl bg-white/5 p-1">
        {(
          [
            ["ai", t("✨ Jaadu se likhwao", "✨ Magic write", "✨ जादू से लिखवाओ")],
            ["khud", t("✍️ Khud likho", "✍️ Write yourself")],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={mode === key}
            onClick={() => setMode(key)}
            className={`min-h-11 rounded-xl px-4 font-semibold transition ${mode === key ? "bg-saffron text-ink" : "text-dusk hover:text-white"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "ai" && (
        <AiPanel
          idea={idea}
          challenge={draft.challenge ? challenge : undefined}
          remixOf={draft.remixOf}
          disabled={!name}
          onDraft={(d) => {
            setDraft((old) => ({ ...d, remixOf: old.remixOf, challenge: old.challenge, note: old.note, noteUrl: old.noteUrl }));
            setMode("khud");
            flash(t("Likh diya ✨ Ab jo chahe badlo, phir Post karo", "Done ✨ Edit anything, then Post", "लिख दिया ✨ अब जो चाहे बदलो, फिर पोस्ट करो"));
          }}
        />
      )}

      {mode === "khud" && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
          <Details draft={draft} update={update} />
          <ChatBuilder draft={draft} update={update} author={name} />
        </div>
      )}

      {mode === "khud" && (
        <div className="flex flex-col gap-3 lg:items-end">
          {tried && checked.errors.length > 0 && (
            <ul className="rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-[#ffc9c0]">
              {checked.errors.map((e) => (
                <li key={e}>• {tm(e)}</li>
              ))}
            </ul>
          )}
          {result && (result.status === "rejected" || result.status === "error") && (
            <div className="rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm text-[#ffc9c0]" role="alert">
              <p className="font-semibold">{result.status === "rejected" ? t("❌ Ye chat post nahi ho sakta", "❌ This chat can't be posted") : t("⚠️ Post nahi hua", "⚠️ Couldn't post")}</p>
              {result.reasons.map((r) => (
                <p key={r}>• {tm(r)}</p>
              ))}
            </div>
          )}
          <DraftsPanel draft={draft} onLoad={(d) => setDraft({ ...emptyDraft(), ...d })} />
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={scheduleOn} onChange={(e) => setScheduleOn(e.target.checked)} className="h-5 w-5 accent-[#ffa41b]" />
              ⏰ {t("Baad mein post karo (schedule)", "Post later (schedule)", "बाद में पोस्ट करो (शेड्यूल)")}
            </label>
            {scheduleOn && (
              <input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
                aria-label={t("Kab post ho", "When to post", "कब पोस्ट हो")}
                className="min-h-11 rounded-xl bg-white px-3 text-ink"
              />
            )}
          </div>
          <button
            type="button"
            onClick={post}
            disabled={posting || !name || (scheduleOn && !scheduleAt)}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-saffron px-10 font-display text-lg font-bold text-ink transition active:scale-[0.98] disabled:opacity-50"
          >
            {posting
              ? t("Post ho raha hai…", "Posting…")
              : !name
                ? t("Pehle @naam chuno ↑", "Pick a @name first ↑")
                : scheduleOn
                  ? t("Schedule karo ⏰", "Schedule ⏰", "शेड्यूल करो ⏰")
                  : t("Post karo 🚀", "Post 🚀", "पोस्ट करो 🚀")}
          </button>
          <p className="text-xs text-dusk">
            <L hi="Bas ek rule: gaali ya gande shabd nahi. Post karte hi chat sab ki feed mein." en="Just one rule: no abuse or dirty words. Your chat goes live as soon as you post." />
          </p>
        </div>
      )}

      {toast && (
        <p role="status" className="pop-in fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm text-white shadow-xl ring-1 ring-white/15 lg:bottom-8">
          {toast}
        </p>
      )}
    </main>
  );
}

// ---------------- @naam chuno ----------------

export function NamePicker({ onDone }: { onDone?: (name: string) => void }) {
  const tm = useMsg();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await claimName(value);
    setBusy(false);
    if (r.name) {
      writeLocal(ME_KEY, r.name);
      onDone?.(r.name);
    } else setError(tm(r.error ?? "Naam save nahi hua, thodi der baad try karo"));
  }

  return (
    <form onSubmit={save} className="glass flex flex-col gap-3 rounded-3xl border-gold/40 p-5 sm:flex-row sm:items-end">
      <label className="flex flex-1 flex-col gap-1.5">
        <span className="font-semibold">
          <L hi="Pehle apna @naam chuno 👤" en="First, pick your @name 👤" />
        </span>
        <span className="text-xs text-dusk">
          <L hi="Tumhare har chat pe yahi dikhega. Login nahi chahiye, ye browser yaad rakhega." en="It shows on all your chats. No login needed, this browser remembers you." />
        </span>
        <span className="mt-1 flex items-center rounded-xl bg-white text-ink focus-within:ring-2 focus-within:ring-gold">
          <span className="pl-3 font-semibold text-muted">@</span>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value.toLowerCase().replace(/\s/g, "_"))}
            maxLength={20}
            placeholder="itihaas_ka_raja"
            autoComplete="off"
            className="min-h-12 flex-1 rounded-xl bg-transparent px-1 outline-none"
          />
        </span>
      </label>
      <button type="submit" disabled={busy || value.length < 3} className="min-h-12 rounded-xl bg-saffron px-6 font-semibold text-ink disabled:opacity-50">
        {busy ? "…" : <L hi="Ye naam lo" en="Take this name" />}
      </button>
      {error && (
        <p className="text-sm text-[#ffc9c0] sm:basis-full" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

// ---------------- Aaj ka challenge ----------------

function ChallengeCard({ challenge, on, onToggle, onUse }: { challenge: Challenge; on: boolean; onToggle: (v: boolean) => void; onUse: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-gold/30 bg-gradient-to-r from-gold/15 to-coral/10 p-4 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">
          🎯 <L hi="Aaj ka challenge" en="Today's challenge" />
        </p>
        <p className="mt-1 font-display text-xl font-bold">
          <L hi={challenge.title} en={challenge.titleEn} hd={challenge.titleHd} />
        </p>
        <p className="text-sm text-dusk"><L hi="Idea" en="Idea" />: {challenge.hint}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={on} onChange={(e) => onToggle(e.target.checked)} className="h-5 w-5 accent-[#ffa41b]" />
          <L hi="Challenge mein daalo" en="Enter the challenge" />
        </label>
        {!on && (
          <button type="button" onClick={onUse} className="min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20">
            <L hi="Isi pe banao" en="Make one on this" />
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------- AI se likhwao ----------------

function AiPanel({ idea, challenge, remixOf, disabled, onDraft }: { idea?: string; challenge?: Challenge; remixOf?: string; disabled: boolean; onDraft: (d: Draft) => void }) {
  const [scene, setScene] = useState(idea ?? "");
  const [chars, setChars] = useState("");
  const t = useT();
  const tm = useMsg();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await aiDraft({ scene: scene || challenge?.title || "", characters: chars || challenge?.hint || "", remixOf });
    setBusy(false);
    if (r.draft) onDraft(r.draft);
    else setError(r.error ? tm(r.error) : t("Abhi likh nahi paaye, dobara try karo", "Couldn't write it right now, try again", "अभी लिख नहीं पाए, दोबारा कोशिश करो"));
  }

  return (
    <form onSubmit={go} className="glass flex flex-col gap-4 rounded-3xl p-5 lg:max-w-3xl">
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          <L hi="Scene kya hai?" en="What's the scene?" />
        </span>
        <textarea
          value={scene}
          onChange={(e) => setScene(e.target.value)}
          rows={3}
          maxLength={600}
          placeholder={
            challenge
              ? t(challenge.title, challenge.titleEn, challenge.titleHd)
              : remixOf
                ? t("Is chat mein kya naya twist chahiye? Jaise: Pluto wapas aa gaya", "What new twist do you want? e.g. Pluto is back")
                : t("Jaise: Newton ka seb Wi-Fi password maang raha hai", "e.g. Newton's apple asks for the Wi-Fi password")
          }
          className="rounded-xl bg-white px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-gold"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          <L hi="Characters (comma se)" en="Characters (comma separated)" />
        </span>
        <input
          value={chars}
          onChange={(e) => setChars(e.target.value)}
          maxLength={200}
          placeholder={challenge?.hint ?? "Newton, Seb, Gravity, Router"}
          className="min-h-12 rounded-xl bg-white px-3 text-ink outline-none focus:ring-2 focus:ring-gold"
        />
      </label>
      {error && (
        <p className="text-sm text-[#ffc9c0]" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy || disabled} className="min-h-13 rounded-2xl bg-saffron px-6 font-display text-lg font-bold text-ink disabled:opacity-50 sm:self-start">
        {busy ? t("Likh rahe hain… ✍️", "Writing… ✍️", "लिख रहे हैं… ✍️") : disabled ? t("Pehle @naam chuno ↑", "Pick a @name first ↑") : t("Jaadu se likhwao ✨", "Magic write ✨", "जादू से लिखवाओ ✨")}
      </button>
      <p className="text-xs text-dusk">
        <L hi="Din mein kuch hi jaadu wale chats free hain. Likhne ke baad har line badal sakte ho." en="A few magic-written chats per day are free. You can edit every line afterwards." hd="दिन में कुछ ही जादू वाली चैट मुफ़्त हैं। लिखने के बाद हर लाइन बदल सकते हो।" />
      </p>
    </form>
  );
}

// ---------------- Group details + characters + note ----------------

const field = "min-h-12 w-full rounded-xl bg-white px-3 text-ink outline-none focus:ring-2 focus:ring-gold";

function Details({ draft, update }: { draft: Draft; update: (p: Partial<Draft>) => void }) {
  const t = useT();
  const [newName, setNewName] = useState("");

  function addMember(e?: React.FormEvent) {
    e?.preventDefault();
    const n = newName.trim().slice(0, LIMITS.name);
    if (!n || draft.members.length >= LIMITS.members || draft.members.some((m) => m.name.toLowerCase() === n.toLowerCase())) return;
    update({ members: [...draft.members, { name: n, color: MEMBER_COLORS[draft.members.length % MEMBER_COLORS.length] }] });
    setNewName("");
  }
  function removeMember(name: string) {
    update({
      members: draft.members.filter((m) => m.name !== name),
      lines: draft.lines.filter((l) => !("from" in l) || l.from !== name),
    });
  }

  return (
    <section className="glass flex flex-col gap-4 rounded-3xl p-5">
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          <L hi="Group ka naam" en="Group name" />
        </span>
        <input value={draft.group} onChange={(e) => update({ group: e.target.value })} maxLength={LIMITS.group} placeholder="Solar System Official 🪐" className={field} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          <L hi="Hook" en="Hook" />{" "}
          <span className="font-normal text-dusk">
            <L hi="(share mein dikhega, optional)" en="(shown when shared, optional)" />
          </span>
        </span>
        <input value={draft.hook} onChange={(e) => update({ hook: e.target.value })} maxLength={LIMITS.hook} placeholder={t("Pluto ko group se nikaal diya gaya 💀", "Pluto got kicked out of the group 💀", "प्लूटो को ग्रुप से निकाल दिया गया 💀")} className={field} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">
            <L hi="Saal / daur" en="Year / era" />
          </span>
          <input value={draft.era} onChange={(e) => update({ era: e.target.value })} maxLength={12} placeholder={t("1665 / Aaj", "1665 / Today", "1665 / आज")} className={field} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold"><L hi="Category" en="Category" /></span>
          <select value={draft.category} onChange={(e) => update({ category: e.target.value as Draft["category"] })} className={field}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {t(c, c)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-semibold">
          <L hi="Characters" en="Characters" /> <span className="font-normal text-dusk">({draft.members.length}/{LIMITS.members})</span>
        </span>
        <ul className="flex flex-wrap gap-2">
          {draft.members.map((m, i) => (
            <li key={m.name} className="flex items-center gap-2 rounded-full bg-white/10 py-1 pr-1 pl-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: MEMBER_COLORS[i % MEMBER_COLORS.length] }}>
                {shortOf(m.name)}
              </span>
              <span className="text-sm font-medium">{m.name}</span>
              <button type="button" onClick={() => removeMember(m.name)} aria-label={`${m.name} hatao`} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15">
                ✕
              </button>
            </li>
          ))}
        </ul>
        {draft.members.length < LIMITS.members && (
          <div className="flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addMember(e)}
              maxLength={LIMITS.name}
              placeholder={t("Jaise: Newton, Seb, Mummy", "E.g. Newton, Apple, Mum", "जैसे: न्यूटन, सेब, मम्मी")}
              className={field}
            />
            <button type="button" onClick={() => addMember()} className="min-h-12 shrink-0 rounded-xl bg-white/10 px-4 font-semibold hover:bg-white/20">
              + <L hi="Jodo" en="Add" />
            </button>
          </div>
        )}
        <p className="text-xs text-dusk">
          <L
            hi={<>Zinda asli logon (actor, neta, khiladi) ki jagah unki cheez lo: &quot;Bat&quot;, &quot;Fans&quot;, &quot;Phone&quot;.</>}
            en={<>Instead of real living people (actors, politicians, players), use their things: &quot;Bat&quot;, &quot;Fans&quot;, &quot;Phone&quot;.</>}
            hd={<>ज़िंदा असली लोगों (एक्टर, नेता, खिलाड़ी) की जगह उनकी चीज़ लो: &quot;बैट&quot;, &quot;फ़ैन्स&quot;, &quot;फ़ोन&quot;।</>}
          />
        </p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="font-semibold">
          <L hi="Note / asli fact" en="Note / real fact" />{" "}
          <span className="font-normal text-dusk">
            <L hi="(optional, chat ke end mein)" en="(optional, shown at the end)" />
          </span>
        </span>
        <textarea
          value={draft.note}
          onChange={(e) => update({ note: e.target.value })}
          maxLength={LIMITS.note}
          rows={2}
          placeholder={t("Pluto 2006 mein dwarf planet bana.", "Pluto became a dwarf planet in 2006.", "प्लूटो 2006 में बौना ग्रह बना।")}
          className="rounded-xl bg-white px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-gold"
        />
      </label>
      {draft.note && (
        <input value={draft.noteUrl} onChange={(e) => update({ noteUrl: e.target.value })} placeholder={t("Source link (https://…), zaroori nahi", "Source link (https://…), optional", "स्रोत लिंक (https://…), ज़रूरी नहीं")} className={field} />
      )}
    </section>
  );
}

// ---------------- WhatsApp jaisa chat editor ----------------

type Sender = { kind: "msg"; from: string } | { kind: "system" } | { kind: "time" };

function ChatBuilder({ draft, update, author }: { draft: Draft; update: (p: Partial<Draft>) => void; author: string }) {
  const [sender, setSender] = useState<Sender | null>(null);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const t = useT();

  const preview: Chat = {
    slug: "draft",
    group: draft.group || "Naya group",
    hook: draft.hook,
    era: draft.era || "Aaj",
    category: draft.category,
    cover: MEMBER_COLORS[0],
    members: draft.members.map((m, i) => ({ name: m.name, short: shortOf(m.name), color: MEMBER_COLORS[i % MEMBER_COLORS.length] })),
    lines: draft.lines,
    fact: { text: draft.note, source: "", url: "" },
    author: author || "tum",
  };

  // Pehla character apne aap chuna jaaye
  const current: Sender | null =
    sender && (sender.kind !== "msg" || draft.members.some((m) => m.name === sender.from))
      ? sender
      : draft.members[0]
        ? { kind: "msg", from: draft.members[0].name }
        : null;

  function send(e?: React.FormEvent) {
    e?.preventDefault();
    const t = text.trim();
    if (!current || !t || draft.lines.length >= LIMITS.lines) return;
    const line: Line = current.kind === "msg" ? { kind: "msg", from: current.from, text: t.slice(0, LIMITS.msg) } : { kind: current.kind, text: t.slice(0, 80) };
    update({ lines: [...draft.lines, line] });
    setText("");
    requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }));
  }
  function addTyping() {
    if (current?.kind !== "msg" || draft.lines.length >= LIMITS.lines) return;
    update({ lines: [...draft.lines, { kind: "typing", from: current.from }] });
  }
  function changeLine(i: number, line: Line | null) {
    const lines = [...draft.lines];
    if (line) lines[i] = line;
    else lines.splice(i, 1);
    update({ lines });
    if (!line) setEditing(null);
  }
  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= draft.lines.length) return;
    const lines = [...draft.lines];
    [lines[i], lines[j]] = [lines[j], lines[i]];
    update({ lines });
    setEditing(j);
  }

  const chip = (active: boolean) =>
    `min-h-9 shrink-0 rounded-full px-3 text-sm font-semibold transition ${active ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-line hover:bg-saffron-soft"}`;

  return (
    <section className="flex flex-col overflow-hidden rounded-3xl bg-ink shadow-2xl ring-1 ring-white/10 lg:sticky lg:top-6">
      <div className="flex items-center gap-3 px-4 py-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-display font-extrabold text-ink">{shortOf(preview.group)}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{preview.group}</p>
          <p className="truncate text-xs text-dusk">{preview.members.map((m) => m.name).join(", ") || "Characters jodo"}</p>
        </div>
        <span className="text-xs text-dusk tabular-nums">
          {draft.lines.length}/{LIMITS.lines}
        </span>
      </div>

      <div ref={listRef} className="doodle-chat flex h-[46vh] min-h-72 flex-col gap-2 overflow-y-auto bg-chatbg p-3.5 text-ink lg:h-[52vh]">
        {draft.lines.length === 0 && (
          <p className="m-auto max-w-60 text-center text-sm text-muted">
            {draft.members.length < 2 ? (
              <L hi="Pehle kam se kam 2 characters jodo, phir yahan messages likho 👇" en="Add at least 2 characters, then write messages here 👇" />
            ) : (
              <L hi="Neeche character chuno aur pehla message likho 👇" en="Pick a character below and write the first message 👇" />
            )}
          </p>
        )}
        {draft.lines.map((line, i) => (
          <div key={i} className="flex flex-col">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setEditing(editing === i ? null : i)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setEditing(editing === i ? null : i))}
              className={`flex cursor-pointer flex-col rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-gold ${editing === i ? "ring-2 ring-saffron ring-offset-2 ring-offset-chatbg" : ""}`}
              aria-label={t("Line badlo", "Edit line", "लाइन बदलो")}
            >
              <ChatLine chat={preview} line={line} />
            </div>
            {editing === i && (
              <LineEditor line={line} members={draft.members.map((m) => m.name)} onChange={(l) => changeLine(i, l)} onMove={(d) => move(i, d)} onClose={() => setEditing(null)} />
            )}
          </div>
        ))}
        {draft.lines.length > 0 && <FactCard chat={preview} />}
      </div>

      {/* Composer */}
      <form onSubmit={send} className="flex flex-col gap-2 bg-ink-2 p-3">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {draft.members.map((m) => (
            <button key={m.name} type="button" onClick={() => setSender({ kind: "msg", from: m.name })} className={chip(current?.kind === "msg" && current.from === m.name)}>
              {m.name}
            </button>
          ))}
          <button type="button" onClick={() => setSender({ kind: "system" })} className={chip(current?.kind === "system")} title={t("Jaise: Pluto left the group", "E.g. Pluto left the group", "जैसे: प्लूटो ने ग्रुप छोड़ दिया")}>
            📢 <L hi="System" en="System" />
          </button>
          <button type="button" onClick={() => setSender({ kind: "time" })} className={chip(current?.kind === "time")} title={t("Jaise: 2 saal baad", "E.g. 2 years later", "जैसे: 2 साल बाद")}>
            ⏳ <L hi="Time" en="Time" />
          </button>
        </div>
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!current}
            maxLength={current?.kind === "msg" ? LIMITS.msg : 80}
            placeholder={
              !current
                ? t("Pehle characters jodo", "Add characters first")
                : current.kind === "msg"
                  ? t(`${current.from} kya bolega?`, `What does ${current.from} say?`, `${current.from} क्या बोलेगा?`)
                  : current.kind === "system"
                    ? "Pluto left the group"
                    : t("2 saal baad", "2 years later")
            }
            className="min-h-12 flex-1 rounded-full bg-white px-4 text-ink outline-none focus:ring-2 focus:ring-gold disabled:opacity-60"
          />
          {current?.kind === "msg" && (
            <button type="button" onClick={addTyping} title={t(`${current.from} typing… (chuppi wala joke)`, `${current.from} is typing… (a silent joke)`, `${current.from} टाइप कर रहा है… (चुप्पी वाला जोक)`)} className="min-h-12 shrink-0 rounded-full bg-white/10 px-3 text-sm font-semibold hover:bg-white/20">
              <L hi="typing…" en="typing…" />
            </button>
          )}
          <button type="submit" disabled={!current || !text.trim()} aria-label={t("Bhejo", "Send", "भेजो")} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-saffron text-ink disabled:opacity-50">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M3 20l18-8L3 4v6l12 2-12 2z" />
            </svg>
          </button>
        </div>
      </form>
    </section>
  );
}

function LineEditor({ line, members, onChange, onMove, onClose }: { line: Line; members: string[]; onChange: (l: Line | null) => void; onMove: (d: -1 | 1) => void; onClose: () => void }) {
  const t = useT();
  const small = "min-h-10 rounded-xl bg-white px-3 text-sm font-semibold text-ink ring-1 ring-line";
  return (
    <div className="mt-2 flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-line">
      {"from" in line && (
        <select value={line.from} onChange={(e) => onChange({ ...line, from: e.target.value })} className="min-h-10 rounded-xl bg-chatbg px-2 text-sm" aria-label={t("Kaun bol raha hai", "Who is speaking", "कौन बोल रहा है")}>
          {members.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      )}
      {"text" in line && (
        <textarea
          value={line.text}
          onChange={(e) => onChange({ ...line, text: e.target.value })}
          rows={2}
          maxLength={line.kind === "msg" ? LIMITS.msg : 80}
          className="rounded-xl bg-chatbg px-3 py-2 text-[15px] outline-none focus:ring-2 focus:ring-gold"
          aria-label="Message"
        />
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onMove(-1)} className={small} aria-label={t("Upar", "Move up", "ऊपर")}>
          ↑
        </button>
        <button type="button" onClick={() => onMove(1)} className={small} aria-label={t("Neeche", "Move down", "नीचे")}>
          ↓
        </button>
        <button type="button" onClick={() => onChange(null)} className={`${small} text-[#b3261e]`}>
          🗑 <L hi="Hatao" en="Delete" />
        </button>
        <button type="button" onClick={onClose} className="ml-auto min-h-10 rounded-xl bg-ink px-4 text-sm font-semibold text-white">
          ✓ <L hi="Done" en="Done" />
        </button>
      </div>
    </div>
  );
}

// ---------------- Post ho gaya ----------------

function Posted({ result, group, onNew }: { result: Extract<PostResult, { slug: string }>; group: string; onNew: () => void }) {
  const tm = useMsg();
  const live = result.status === "published";
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 px-5 pt-16 pb-10 text-center lg:pt-24">
      <span className="text-7xl">{live ? "🎉" : "⏳"}</span>
      <h1 className="font-display text-4xl font-extrabold">
        {result.publishAt ? (
          <L hi="Schedule ho gaya ⏰" en="Scheduled ⏰" hd="शेड्यूल हो गया ⏰" />
        ) : live ? (
          <L hi="Chat live ho gaya!" en="Your chat is live!" hd="चैट लाइव हो गई!" />
        ) : (
          <L hi="Review mein hai" en="In review" />
        )}
      </h1>
      {result.publishAt && <p className="font-semibold text-gold">{new Date(result.publishAt).toLocaleString()}</p>}
      <p className="text-white/75">
        {live ? (
          <>
            <b>{group}</b> <L hi="ab sab ki feed mein hai. Dosto ko bhejo, likes aane do 🔥" en="is now in everyone's feed. Send it to friends and let the likes roll in 🔥" />
          </>
        ) : (
          <L hi="Ek baar hamari team check karegi. Theek hua toh jaldi feed mein aa jaayega." en="Our team will take a quick look. If it's fine, it'll be in the feed soon." hd="एक बार हमारी टीम जाँचेगी। ठीक हुआ तो जल्दी फ़ीड में आ जाएगा।" />
        )}
      </p>
      {!live && result.reasons.length > 0 && (
        <ul className="glass rounded-2xl px-4 py-3 text-left text-sm">
          {result.reasons.map((r) => (
            <li key={r}>• {tm(r)}</li>
          ))}
        </ul>
      )}
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        {live && (
          <Link href={`/chat/${result.slug}`} className="flex min-h-13 flex-1 items-center justify-center rounded-2xl bg-saffron px-6 font-semibold text-ink">
            <L hi="Apna chat dekho →" en="See your chat →" />
          </Link>
        )}
        <button type="button" onClick={onNew} className="min-h-13 flex-1 rounded-2xl bg-white/10 px-6 font-semibold hover:bg-white/20">
          <L hi="Ek aur banao ✍️" en="Make another ✍️" />
        </button>
      </div>
    </main>
  );
}
