"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toggleFollow, type ChatHit } from "@/app/actions";
import { apiSearch } from "./api";
import type { CreatorHit } from "@/lib/db";
import { useFollowSync } from "./follow";
import { L, useT } from "./lang";
import { FOLLOWING_KEY, ME_KEY, useLocal, useLocalSet } from "./local";

const RECENT_KEY = "ci:recent";
type Look = { avatar: string; color: string } | undefined;

function Face({ name, look, size = 52 }: { name: string; look: Look; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white"
      style={{ width: size, height: size, fontSize: size * 0.42, background: look?.color || "#d48a1e" }}
    >
      {look?.avatar || name.slice(0, 2).toUpperCase()}
    </span>
  );
}

function FollowBtn({ name }: { name: string }) {
  const router = useRouter();
  const following = useLocalSet(FOLLOWING_KEY);
  const [me] = useLocal(ME_KEY);
  const t = useT();
  const on = following.has(name);
  if (me === name) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        following.toggle(name, !on);
        const r = await toggleFollow(name);
        if (r.following === undefined) {
          following.toggle(name, on);
          if (r.needName) router.push("/profile");
        } else following.toggle(name, r.following);
      }}
      className={`min-h-9 shrink-0 rounded-xl px-4 text-sm font-semibold ${on ? "bg-white/10 text-white" : "bg-[#4f8cff] text-white"}`}
    >
      {on ? t("Following ✓", "Following", "फ़ॉलो कर रहे ✓") : t("Follow", "Follow", "फ़ॉलो")}
    </button>
  );
}

export default function SearchView({ suggested }: { suggested: { name: string; look: Look; note: string }[] }) {
  useFollowSync();
  const t = useT();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"users" | "chats">("users");
  const [res, setRes] = useState<{ q: string; users: CreatorHit[]; chats: ChatHit[] } | null>(null);
  const [recentRaw, setRecent] = useLocal(RECENT_KEY);
  const recent = recentRaw ? recentRaw.split(",").filter(Boolean) : [];
  const input = useRef<HTMLInputElement>(null);
  const term = q.trim();

  // Type karte hi dhoondo (thoda ruk ke, har akshar pe nahi)
  useEffect(() => {
    if (!term) return;
    let live = true;
    const tm = setTimeout(() => {
      apiSearch(term)
        .then((r) => live && setRes({ q: term, ...r }))
        .catch(() => live && setRes({ q: term, users: [], chats: [] }));
    }, 250);
    return () => {
      live = false;
      clearTimeout(tm);
    };
  }, [term]);

  const remember = (name: string) => setRecent([name, ...recent.filter((r) => r !== name)].slice(0, 10).join(","));
  const loading = term !== "" && res?.q !== term;
  const users = term && res ? res.users : [];
  const chats = term && res ? res.chats : [];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col bg-night/80 pb-10 backdrop-blur-md lg:my-6 lg:min-h-0 lg:rounded-3xl lg:ring-1 lg:ring-white/10">
      {/* Search box (upar chipka hua) */}
      <div className="sticky top-0 z-10 flex flex-col gap-3 bg-night/90 px-4 pt-[max(env(safe-area-inset-top),14px)] pb-3 backdrop-blur-xl lg:rounded-t-3xl lg:pt-6">
        <h1 className="font-display text-2xl font-extrabold lg:text-3xl">{t("Search", "Search")}</h1>
        <label className="flex items-center gap-2 rounded-xl bg-white/10 px-3 focus-within:ring-2 focus-within:ring-gold">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="shrink-0 text-white/60" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={input}
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("@naam ya chat dhoondo…", "Search @people or chats…")}
            aria-label={t("Search", "Search", "खोजें")}
            className="min-h-11 flex-1 bg-transparent text-white outline-none placeholder:text-white/40"
          />
          {q && (
            <button type="button" onClick={() => (setQ(""), input.current?.focus())} aria-label={t("Saaf karo", "Clear")} className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-xs">
              ✕
            </button>
          )}
        </label>
        {term && (
          <div role="tablist" className="flex border-b border-white/10">
            {(
              [
                ["users", t("Log", "Accounts"), users.length],
                ["chats", "Chats", chats.length],
              ] as const
            ).map(([key, label, n]) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`-mb-px min-h-11 flex-1 border-b-2 text-sm font-semibold ${tab === key ? "border-white text-white" : "border-transparent text-white/50"}`}
              >
                {label} {res && !loading ? `(${n})` : ""}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 pt-2">
        {!term ? (
          <>
            {recent.length > 0 && (
              <section className="mb-6">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-semibold">{t("Haal hi mein", "Recent")}</h2>
                  <button type="button" onClick={() => setRecent("")} className="text-sm font-semibold text-[#6ea2ff]">
                    {t("Saaf karo", "Clear all")}
                  </button>
                </div>
                <ul className="flex flex-col">
                  {recent.map((n) => (
                    <li key={n}>
                      <Link href={`/u/${n}`} className="flex items-center gap-3 rounded-xl px-1 py-2 hover:bg-white/5">
                        <Face name={n} look={suggested.find((s) => s.name === n)?.look} size={44} />
                        <span className="font-semibold">@{n}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className="mb-2 font-semibold">{t("Inko follow karo 👑", "Suggested for you 👑")}</h2>
              {suggested.length === 0 ? (
                <p className="py-6 text-sm text-white/60">{t("Abhi koi creator nahi. Pehle tum chat banao!", "No creators yet. Be the first to post a chat!")}</p>
              ) : (
                <ul className="flex flex-col">
                  {suggested.map((s) => (
                    <li key={s.name} className="flex items-center gap-3 py-2">
                      <Link href={`/u/${s.name}`} onClick={() => remember(s.name)} className="flex min-w-0 flex-1 items-center gap-3">
                        <Face name={s.name} look={s.look} />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">@{s.name}</span>
                          {s.note && <span className="block truncate text-sm text-white/55">{s.note} <L hi="chats" en="chats" /></span>}
                        </span>
                      </Link>
                      <FollowBtn name={s.name} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : loading && !res ? (
          <p className="py-10 text-center text-white/60">{t("Dhoond rahe hain…", "Searching…")}</p>
        ) : tab === "users" ? (
          users.length === 0 ? (
            <p className="py-10 text-center text-white/60">{t(`"${term}" naam ka koi nahi mila`, `No accounts found for "${term}"`, `"${term}" नाम का कोई नहीं मिला`)}</p>
          ) : (
            <ul className={`flex flex-col ${loading ? "opacity-60" : ""}`}>
              {users.map((u) => (
                <li key={u.name} className="flex items-center gap-3 py-2">
                  <Link href={`/u/${u.name}`} onClick={() => remember(u.name)} className="flex min-w-0 flex-1 items-center gap-3">
                    <Face name={u.name} look={u} />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">@{u.name}</span>
                      {u.bio && <span className="block truncate text-sm text-white/55">{u.bio}</span>}
                    </span>
                  </Link>
                  <FollowBtn name={u.name} />
                </li>
              ))}
            </ul>
          )
        ) : chats.length === 0 ? (
          <p className="py-10 text-center text-white/60">{t(`"${term}" se koi chat nahi mila`, `No chats found for "${term}"`, `"${term}" से कोई चैट नहीं मिली`)}</p>
        ) : (
          <ul className={`flex flex-col gap-1 ${loading ? "opacity-60" : ""}`}>
            {chats.map((c) => (
              <li key={c.slug}>
                <Link href={`/chat/${c.slug}`} className="flex items-center gap-3 rounded-xl px-1 py-2.5 hover:bg-white/5">
                  <Face name={c.short} look={{ avatar: c.short, color: c.cover }} size={46} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{t(c.group, c.groupEn ?? c.group, c.groupHd ?? c.group)}</span>
                    <span className="block truncate text-sm text-white/55">
                      {c.author ? `@${c.author} · ` : ""}
                      {t(c.hook, c.hookEn ?? c.hook, c.hookHd ?? c.hook)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
