"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { addComment, deleteComment } from "@/app/actions";
import { apiComments, apiSearch } from "./api";
import type { CommentRow } from "@/lib/db";
import { agoText } from "@/lib/i18n";
import { L, pick, useLang, useMsg } from "./lang";
import { ME_KEY, useLocal } from "./local";

// "@naam" ko profile ka link bana do
function withMentions(text: string) {
  return text.split(/(@[a-z0-9_]{3,20})/g).map((part, i) =>
    /^@[a-z0-9_]{3,20}$/.test(part) ? (
      <Link key={i} href={`/u/${part.slice(1)}`} className="font-semibold text-[#6ea2ff] hover:underline">
        {part}
      </Link>
    ) : (
      part
    ),
  );
}


// 💬 Comments (roast replies). Reels mein neeche se khulne wali sheet, chat page pe seedha list.
export default function Comments({ slug, onCount, dark = true }: { slug: string; onCount?: (n: number) => void; dark?: boolean }) {
  const [items, setItems] = useState<CommentRow[] | null>(null);
  const [owner, setOwner] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [me] = useLocal(ME_KEY);
  const lang = useLang();
  const t = (hi: string, en: string, hd?: string) => pick(lang, hi, en, hd);
  const msgOf = useMsg();
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // @ likhte hi logon ke naam sujhao (tag karo, unhe notification jaayega)
  const tagging = text.match(/@([a-z0-9_]{1,20})$/i)?.[1]?.toLowerCase() ?? "";
  const [hints, setHints] = useState<{ q: string; names: string[] }>({ q: "", names: [] });
  useEffect(() => {
    if (!tagging) return;
    let live = true;
    const tm = setTimeout(() => apiSearch(tagging).then((r) => live && setHints({ q: tagging, names: r.users.map((u) => u.name).slice(0, 5) })), 200);
    return () => {
      live = false;
      clearTimeout(tm);
    };
  }, [tagging]);
  const suggestions = tagging && hints.q === tagging ? hints.names : [];

  useEffect(() => {
    let live = true;
    apiComments(slug)
      .catch(() => ({ comments: [], me: null, owner: null, error: "Comments load nahi hue" }))
      .then((r) => {
      if (!live) return;
      setItems(r.comments);
      setOwner(r.owner);
      if (r.error) setError(r.error);
    });
    return () => {
      live = false;
    };
  }, [slug]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    const r = await addComment(slug, text);
    setBusy(false);
    if (!r.comment) {
      setError(r.error ?? t("Comment nahi hua", "Couldn't post comment", "कमेंट नहीं हुआ"));
      return;
    }
    const next = [...(items ?? []), r.comment];
    setItems(next);
    onCount?.(next.length);
    setText("");
    requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }));
  }

  async function remove(id: number) {
    const before = items ?? [];
    const next = before.filter((c) => c.id !== id);
    setItems(next);
    onCount?.(next.length);
    const r = await deleteComment(id);
    if (!r.ok) {
      setItems(before);
      onCount?.(before.length);
      setError(r.error ?? t("Delete nahi hua", "Couldn't delete", "डिलीट नहीं हुआ"));
    }
  }

  const muted = dark ? "text-white/55" : "text-muted";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ul ref={listRef} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-3">
        {items === null && <li className={`py-6 text-center text-sm ${muted}`}>{t("Load ho raha hai…", "Loading…")}</li>}
        {items?.length === 0 && (
          <li className="flex flex-col items-center gap-1 py-8 text-center">
            <span className="text-3xl">💬</span>
            <span className="font-semibold">{t("Abhi koi comment nahi", "No comments yet")}</span>
            <span className={`text-sm ${muted}`}>{t("Pehla roast tumhara 🔥", "Be the first to roast 🔥")}</span>
          </li>
        )}
        {items?.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Link
              href={`/u/${c.author}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ background: c.look?.color || "#3a4664" }}
            >
              {c.look?.avatar || c.author.slice(0, 2).toUpperCase()}
            </Link>
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <Link href={`/u/${c.author}`} className="mr-1.5 font-semibold hover:underline">
                  @{c.author}
                </Link>
                {c.author === owner && <span className="mr-1.5 rounded bg-gold/20 px-1 text-[10px] font-bold text-gold"><L hi="CREATOR" en="CREATOR" /></span>}
                <span className={`text-xs ${muted}`}>{agoText(c.created_at, lang)}</span>
              </p>
              <p className="text-[15px] break-words whitespace-pre-line">{withMentions(c.text)}</p>
            </div>
            {me && (c.author === me || owner === me) && (
              <button type="button" onClick={() => remove(c.id)} aria-label={t("Comment hatao", "Delete comment")} className={`h-8 shrink-0 rounded-full px-2 text-xs ${muted} hover:text-coral`}>
                {t("Hatao", "Delete")}
              </button>
            )}
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="px-4 pb-1 text-sm text-coral">
          {msgOf(error)}{" "}
          {error.includes("@naam") && (
            <Link href="/profile" className="font-semibold underline">
              {t("Naam banao →", "Pick a name →")}
            </Link>
          )}
        </p>
      )}

      {suggestions.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pt-2">
          {suggestions.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setText((v) => v.replace(/@([a-z0-9_]{1,20})$/i, `@${n} `));
                inputRef.current?.focus();
              }}
              className="shrink-0 rounded-full bg-[#4f8cff]/20 px-3 py-1.5 text-sm font-semibold text-[#9cc0ff]"
            >
              @{n}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={send} className={`flex items-center gap-2 border-t px-3 py-2.5 ${dark ? "border-white/10" : "border-line"}`}>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink"
          aria-hidden
        >
          {me ? me.slice(0, 2).toUpperCase() : "?"}
        </span>
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          placeholder={me ? t(`@${me} ke naam se roast likho…`, `Roast as @${me}…`, `@${me} के नाम से रोस्ट लिखो…`) : t("Comment karo (pehle @naam chahiye)", "Comment (pick a @name first)")}
          aria-label={t("Comment", "Comment", "कमेंट")}
          className={`min-h-11 min-w-0 flex-1 rounded-full px-4 outline-none focus:ring-2 focus:ring-gold ${dark ? "bg-white/10 text-white placeholder:text-white/40" : "bg-white text-ink ring-1 ring-line"}`}
        />
        <button type="submit" disabled={busy || !text.trim()} className="min-h-11 shrink-0 px-2 font-semibold text-[#6ea2ff] disabled:opacity-40">
          {busy ? "…" : t("Post", "Post", "पोस्ट")}
        </button>
      </form>
    </div>
  );
}
