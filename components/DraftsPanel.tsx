"use client";

import { useState } from "react";
import type { Draft } from "@/lib/draft";
import { L, useT } from "./lang";
import { useLocal } from "./local";

const DRAFTS_KEY = "ci:drafts";
type Saved = { id: string; title: string; at: number; draft: Draft };

// 📝 Drafts: adhoore chats save karo, baad mein poore karo (is browser mein)
export default function DraftsPanel({ draft, onLoad }: { draft: Draft; onLoad: (d: Draft) => void }) {
  const t = useT();
  const [raw, setRaw] = useLocal(DRAFTS_KEY);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  let list: Saved[] = [];
  try {
    list = raw ? JSON.parse(raw) : [];
  } catch {
    list = [];
  }
  const write = (l: Saved[]) => setRaw(JSON.stringify(l.slice(0, 20)));

  function save() {
    if (!draft.lines.length && !draft.group) return setMsg(t("Pehle kuch likho", "Write something first", "पहले कुछ लिखो"));
    const first = draft.lines.find((l) => l.kind === "msg");
    const title = draft.group || (first && "text" in first ? first.text : "") || "Draft";
    write([{ id: Math.random().toString(36).slice(2, 9), title: String(title).slice(0, 40), at: Date.now(), draft }, ...list]);
    setMsg(t("Draft save ho gaya 💾", "Draft saved 💾", "ड्राफ़्ट सेव हो गया 💾"));
    setTimeout(() => setMsg(""), 2000);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={save} className="min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20">
          💾 {t("Draft save karo", "Save draft", "ड्राफ़्ट सेव करो")}
        </button>
        {list.length > 0 && (
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20">
            📝 {t("Mere drafts", "My drafts", "मेरे ड्राफ़्ट")} ({list.length}) {open ? "▲" : "▼"}
          </button>
        )}
        {msg && <span className="text-sm text-[#7ee2a0]">{msg}</span>}
      </div>
      {open && (
        <ul className="glass flex flex-col gap-1 rounded-2xl p-2">
          {list.map((d) => (
            <li key={d.id} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/5">
              <button
                type="button"
                onClick={() => {
                  onLoad(d.draft);
                  setOpen(false);
                }}
                className="min-w-0 flex-1 text-left"
              >
                <span className="block truncate font-semibold">{d.title}</span>
                <span className="text-xs text-dusk">
                  {d.draft.lines.length} <L hi="lines" en="lines" /> · {new Date(d.at).toLocaleString()}
                </span>
              </button>
              <button type="button" onClick={() => write(list.filter((x) => x.id !== d.id))} aria-label={t("Draft hatao", "Delete draft", "ड्राफ़्ट हटाओ")} className="h-9 w-9 rounded-full text-dusk hover:bg-white/10 hover:text-coral">
                🗑
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
