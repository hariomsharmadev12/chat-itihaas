"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminClearReports, adminDeleteComment, adminLogin, adminLogout, adminSetStatus } from "@/app/admin/actions";
import type { AdminChat, CommentRow } from "@/lib/db";

type Tab = "pending" | "reported" | "users" | "comments";

export default function AdminPanel({
  loggedIn,
  pending = [],
  users = [],
  reported = [],
  comments = [],
}: {
  loggedIn: boolean;
  pending?: AdminChat[];
  users?: AdminChat[];
  reported?: (AdminChat & { reports: number })[];
  comments?: CommentRow[];
}) {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("pending");
  const [gone, setGone] = useState<Set<string>>(new Set());
  const hide = (k: string) => setGone((g) => new Set(g).add(k));

  if (!loggedIn)
    return (
      <main className="mx-auto flex max-w-sm flex-col gap-4 px-5 py-24">
        <h1 className="text-center font-display text-3xl font-extrabold">🛡️ Admin</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await adminLogin(pw);
            if (r.ok) router.refresh();
            else setErr("Galat password");
          }}
          className="flex flex-col gap-3"
        >
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" autoFocus className="min-h-12 rounded-xl bg-white px-4 text-ink" />
          <button type="submit" className="min-h-12 rounded-xl bg-saffron font-semibold text-ink">
            Login
          </button>
          {err && <p className="text-center text-coral">{err}</p>}
        </form>
      </main>
    );

  async function setStatus(slug: string, status: "published" | "rejected") {
    const r = await adminSetStatus(slug, status);
    if (r.ok) hide(slug);
    else alertBox(r.error ?? "Nahi hua");
  }
  function alertBox(m: string) {
    setErr(m);
    setTimeout(() => setErr(""), 3000);
  }

  const tabs: [Tab, string, number][] = [
    ["pending", "⏳ Pending", pending.filter((c) => !gone.has(c.slug)).length],
    ["reported", "🚩 Reported", reported.filter((c) => !gone.has(c.slug)).length],
    ["users", "👥 Naye user chats", users.filter((c) => !gone.has(c.slug)).length],
    ["comments", "💬 Comments", comments.filter((c) => !gone.has(`c${c.id}`)).length],
  ];

  const row = (c: AdminChat, extra?: React.ReactNode) =>
    gone.has(c.slug) ? null : (
      <li key={c.slug} className="flex flex-col gap-2 rounded-2xl bg-night/80 p-4 ring-1 ring-white/10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-dusk">
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold uppercase">{c.kind}</span>
          <span>{c.status}</span>
          {c.author && <span>@{c.author}</span>}
          <span>{new Date(c.created_at).toLocaleString()}</span>
          {extra}
        </div>
        <p className="font-semibold">{c.data.group}</p>
        <ul className="max-h-40 overflow-y-auto rounded-xl bg-chatbg p-2 text-sm text-ink">
          {c.data.lines.slice(0, 14).map((l, i) => (
            <li key={i}>{"text" in l ? (l.kind === "msg" ? <><b>{l.from}:</b> {l.text}</> : <i>{l.text}</i>) : null}</li>
          ))}
        </ul>
        {c.review != null && <pre className="max-h-24 overflow-auto rounded-lg bg-black/40 p-2 text-[11px] text-white/60">{JSON.stringify(c.review).slice(0, 600)}</pre>}
        <div className="flex flex-wrap gap-2">
          {c.status !== "published" && (
            <button type="button" onClick={() => setStatus(c.slug, "published")} className="min-h-10 rounded-xl bg-[#2e7d5b] px-4 text-sm font-semibold">
              ✅ Publish
            </button>
          )}
          <button type="button" onClick={() => setStatus(c.slug, "rejected")} className="min-h-10 rounded-xl bg-[#b3261e] px-4 text-sm font-semibold">
            🗑 Hatao (reject)
          </button>
          <Link href={`/chat/${c.slug}`} target="_blank" className="flex min-h-10 items-center rounded-xl bg-white/10 px-4 text-sm font-semibold">
            Kholo ↗
          </Link>
        </div>
      </li>
    );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-[max(env(safe-area-inset-top),56px)] pb-10 lg:px-10 lg:py-10">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-extrabold">🛡️ Admin</h1>
        <button
          type="button"
          onClick={async () => {
            await adminLogout();
            router.refresh();
          }}
          className="min-h-10 rounded-xl bg-white/10 px-4 text-sm font-semibold"
        >
          Logout
        </button>
      </header>
      {err && <p className="rounded-xl bg-coral/20 px-3 py-2 text-sm">{err}</p>}
      <div role="tablist" className="no-scrollbar flex gap-2 overflow-x-auto">
        {tabs.map(([k, label, n]) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`min-h-11 shrink-0 rounded-xl px-4 font-semibold ${tab === k ? "bg-white text-ink" : "bg-white/10"}`}
          >
            {label} ({n})
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-3">
        {tab === "pending" && (pending.length ? pending.map((c) => row(c)) : <Empty />)}
        {tab === "reported" &&
          (reported.length
            ? reported.map((c) =>
                row(
                  c,
                  <>
                    <span className="font-bold text-coral">🚩 {c.reports} reports</span>
                    <button type="button" onClick={async () => (await adminClearReports(c.slug)).ok && hide(c.slug)} className="underline">
                      Reports saaf karo (theek hai)
                    </button>
                  </>,
                ),
              )
            : <Empty />)}
        {tab === "users" && (users.length ? users.map((c) => row(c)) : <Empty />)}
        {tab === "comments" &&
          (comments.length ? (
            comments.map((c) =>
              gone.has(`c${c.id}`) ? null : (
                <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-night/80 p-3 ring-1 ring-white/10">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-dusk">
                      @{c.author} · <Link href={`/chat/${c.slug}`} className="underline">{c.slug}</Link> · {new Date(c.created_at).toLocaleString()}
                    </p>
                    <p className="break-words">{c.text}</p>
                  </div>
                  <button type="button" onClick={async () => (await adminDeleteComment(c.id)).ok && hide(`c${c.id}`)} className="min-h-10 shrink-0 rounded-xl bg-[#b3261e] px-3 text-sm font-semibold">
                    🗑
                  </button>
                </li>
              ),
            )
          ) : (
            <Empty />
          ))}
      </ul>
    </main>
  );
}

function Empty() {
  return <li className="py-10 text-center text-white/60">Kuch nahi 🎉</li>;
}
