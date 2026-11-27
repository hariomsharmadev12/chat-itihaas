"use client";

// 💬 Character se WhatsApp jaisi baat. Baatein sirf isi browser mein save hoti hain.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHARACTERS, yearsOf, type Character } from "@/lib/characters";
import { L, pick, useLang, useT } from "./lang";
import { useLocal, writeLocal } from "./local";

type Msg = { role: "user" | "assistant"; text: string; at: number };

const keyOf = (id: string) => `ci:talk:${id}`;

function parse(raw: string): Msg[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string").slice(-40) : [];
  } catch {
    return [];
  }
}

function time(at: number) {
  return new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function TalkChat({ character: c }: { character: Character }) {
  const lang = useLang();
  const t = useT();
  const [raw] = useLocal(keyOf(c.id));
  const msgs = useMemo(() => parse(raw), [raw]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs.length, busy, error]);

  const save = (list: Msg[]) => writeLocal(keyOf(c.id), JSON.stringify(list.slice(-40)));

  async function send(q: string, base: Msg[] = msgs) {
    const clean = q.trim().slice(0, 300);
    if (!clean || busy) return;
    const list: Msg[] = [...base, { role: "user", text: clean, at: Date.now() }];
    save(list);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/talk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, lang, messages: list.map(({ role, text }) => ({ role, text })) }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (data.reply) save([...list, { role: "assistant", text: data.reply, at: Date.now() }]);
      else setError(data.error || t("Jawab nahi aaya, dobara try karo", "No reply, try again", "जवाब नहीं आया, दोबारा कोशिश करो"));
    } catch {
      setError(t("Internet check karo aur dobara bhejo", "Check your internet and send again", "इंटरनेट देखो और दोबारा भेजो"));
    }
    setBusy(false);
  }

  // Aakhri sawaal ka jawab nahi aaya: wahi dobara bhejo
  function retry() {
    const last = msgs[msgs.length - 1];
    if (last?.role === "user") void send(last.text, msgs.slice(0, -1));
  }

  function reset() {
    if (msgs.length && !confirm(t("Saari baatein mita dein?", "Clear this whole chat?", "सारी बातें मिटा दें?"))) return;
    save([]);
    setError("");
  }

  const hello = t(
    `Namaste! Main ${c.name} hoon ${c.emoji} Kuch bhi poochho, mazaak bhi milega aur asli fact bhi.`,
    `Hello! I'm ${c.name} ${c.emoji} Ask me anything: you'll get a joke and a real fact.`,
    `नमस्ते! मैं ${c.hd} हूँ ${c.emoji} कुछ भी पूछो, मज़ाक भी मिलेगा और असली तथ्य भी।`,
  );
  const others = CHARACTERS.filter((x) => x.id !== c.id).slice(0, 6);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 lg:px-10 lg:py-8">
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col lg:h-[calc(100dvh-4rem)] lg:min-h-0 lg:max-w-3xl lg:overflow-clip lg:rounded-3xl lg:shadow-2xl lg:ring-1 lg:ring-white/15">
        <header className="sticky top-0 z-10 flex items-center gap-3 bg-ink px-3 pt-[max(env(safe-area-inset-top),12px)] pb-3 text-white lg:px-5 lg:pt-4 lg:pb-4">
          <Link href="/baat" aria-label={t("Wapas", "Back", "वापस")} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink-2">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl" style={{ background: c.color }}>
            {c.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[17px] font-semibold lg:text-xl">{lang === "hd" ? c.hd : c.name}</h1>
            <p className="truncate text-[13px] text-[#c9d2e6]" aria-live="polite">
              {busy ? <span className="text-[#7ee2a0]">{t("typing…", "typing…", "टाइप कर रहे हैं…")}</span> : `${yearsOf(c, lang)} · ${pick(lang, c.who.hi, c.who.en, c.who.hd)}`}
            </p>
          </div>
          <button type="button" onClick={reset} aria-label={t("Naya chat", "New chat", "नई चैट")} title={t("Naya chat", "New chat", "नई चैट")} className="flex h-10 w-10 items-center justify-center rounded-full text-lg hover:bg-ink-2">
            🗑️
          </button>
        </header>

        <div className="doodle-chat flex flex-1 flex-col gap-2 overflow-y-auto bg-chatbg px-3 py-4 text-ink lg:px-6">
          <p className="mx-auto mb-1 max-w-[90%] rounded-lg bg-[#fff4c4] px-3 py-1.5 text-center text-[12px] text-[#6b5a1e]">
            🎭 <L hi="Mazaak wali kalpana hai, asli quote nahi. Facts kitaab se bhi check karo." en="Playful role-play, not real quotes. Double-check facts for exams." hd="मज़ाक वाली कल्पना है, असली कोट नहीं। तथ्य किताब से भी जाँचो।" />
          </p>
          <Bubble c={c} text={hello} />
          {msgs.map((m, i) => (m.role === "user" ? <Mine key={i} text={m.text} at={m.at} /> : <Bubble key={i} c={c} text={m.text} at={m.at} />))}
          {busy && (
            <span className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-white px-3 py-2.5 shadow-sm" aria-label={t("typing…", "typing…", "टाइप कर रहे हैं…")}>
              <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
              <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
              <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
            </span>
          )}
          {error && (
            <p role="alert" className="mx-auto flex max-w-[90%] flex-wrap items-center justify-center gap-2 rounded-lg bg-[#ffe1dc] px-3 py-1.5 text-center text-[13px] text-[#8a2414]">
              {error}
              {msgs[msgs.length - 1]?.role === "user" && (
                <button type="button" onClick={retry} className="font-semibold underline">
                  {t("Dobara bhejo", "Retry", "दोबारा भेजो")}
                </button>
              )}
            </p>
          )}
          {!msgs.some((m) => m.role === "user") && !busy && (
            <div className="mt-2 flex flex-wrap justify-end gap-2">
              {c.starters.map((s) => {
                const q = pick(lang, s.hi, s.en, s.hd);
                return (
                  <button key={s.en} type="button" onClick={() => send(q)} className="rounded-full bg-[#dcf8c6] px-3 py-1.5 text-left text-[13px] font-medium text-[#1d3b12] shadow-sm ring-1 ring-[#b7e39a] hover:bg-[#cdf2b0]">
                    {q}
                  </button>
                );
              })}
            </div>
          )}
          <div ref={bottom} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(text);
          }}
          className="sticky bottom-0 flex items-end gap-2 bg-ink px-3 pt-2 pb-[max(env(safe-area-inset-bottom),10px)] lg:px-5 lg:pb-4"
        >
          <label htmlFor="talk" className="sr-only">
            {t("Message likho", "Type a message", "मैसेज लिखो")}
          </label>
          <input
            id="talk"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 300))}
            placeholder={t(`${c.name} se poochho…`, `Ask ${c.name}…`, `${c.hd} से पूछो…`)}
            autoComplete="off"
            enterKeyHint="send"
            className="min-h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-ink outline-none focus:ring-2 focus:ring-gold"
          />
          <button
            type="submit"
            disabled={!text.trim() || busy}
            aria-label={t("Bhejo", "Send", "भेजो")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-white transition disabled:opacity-40"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a1 1 0 0 0-1.39 1.18L4 11l9 1-9 1-1.99 6.22a1 1 0 0 0 1.39 1.18z" />
            </svg>
          </button>
        </form>
      </main>

      {/* Sirf laptop pe: aur kis se baat karein */}
      <aside className="sticky top-8 hidden w-80 shrink-0 flex-col gap-4 self-start lg:flex">
        <section className="glass flex flex-col items-center gap-2 rounded-3xl p-6 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full text-4xl ring-2 ring-white/20" style={{ background: c.color }}>
            {c.emoji}
          </span>
          <h2 className="font-display text-xl font-bold">{lang === "hd" ? c.hd : c.name}</h2>
          <p className="text-sm text-dusk">{yearsOf(c, lang)}</p>
          <p className="text-sm text-white/80">{pick(lang, c.who.hi, c.who.en, c.who.hd)}</p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">
            <L hi="Aur kis se baat karoge?" en="Who else?" hd="और किससे बात करोगे?" />
          </h2>
          {others.map((o) => (
            <Link key={o.id} href={`/baat/${o.id}`} className="glass flex items-center gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5 hover:bg-white/10">
              <span className="flex h-10 w-10 items-center justify-center rounded-full text-xl" style={{ background: o.color }}>
                {o.emoji}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{lang === "hd" ? o.hd : o.name}</span>
                <span className="block truncate text-xs text-dusk">{pick(lang, o.who.hi, o.who.en, o.who.hd)}</span>
              </span>
            </Link>
          ))}
        </section>
      </aside>
    </div>
  );
}

function Bubble({ c, text, at }: { c: Character; text: string; at?: number }) {
  const lang = useLang();
  return (
    <div className="pop-in flex max-w-[85%] items-end gap-2 self-start">
      <span aria-hidden className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm" style={{ background: c.color }}>
        {c.emoji}
      </span>
      <p className="rounded-2xl rounded-bl-md bg-white px-3 py-2 text-[15px] leading-snug whitespace-pre-wrap shadow-sm">
        <span className="block text-[12px] font-semibold" style={{ color: c.color }}>
          {lang === "hd" ? c.hd : c.name}
        </span>
        {text}
        {at && <span className="ml-2 align-bottom text-[10px] text-muted">{time(at)}</span>}
      </p>
    </div>
  );
}

function Mine({ text, at }: { text: string; at: number }) {
  return (
    <p className="pop-in max-w-[80%] self-end rounded-2xl rounded-br-md bg-[#dcf8c6] px-3 py-2 text-[15px] leading-snug whitespace-pre-wrap shadow-sm">
      {text}
      <span className="ml-2 align-bottom text-[10px] text-muted">{time(at)} ✓✓</span>
    </p>
  );
}
