"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { categories, type Category, type Chat } from "@/lib/chats";
import CardArt from "./CardArt";
import { Era, L, pick, useLang, useT } from "./lang";
import Tilt from "./Tilt";

type Filter = "Sab" | Category;

const PER_PAGE = 10; // ek page pe kitne chats

// Har topic tile ka naam, rang aur chhota illustration
const TILES: Record<Filter, { label: string; en?: string; tint: string; icon: ReactNode }> = {
  Sab: {
    label: "Saare chats",
    en: "All chats",
    tint: "from-gold/25 to-gold/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <path d="M34 20a13 13 0 0 1-19 11.5L6 34l2.5-8A13 13 0 1 1 34 20z" fill="#f2b544" />
        <path d="M14 18h12M14 23h8" stroke="#2a1606" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  History: {
    label: "Itihaas",
    en: "History",
    tint: "from-[#c2412d]/30 to-[#c2412d]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <path d="M6 36V16h6v-4h4v4h8v-4h4v4h6v20z" fill="#e0693a" />
        <path d="M15 36V26c0-7 10-7 10 0v10z" fill="#3a1820" />
        <path d="M14 12c0-6 12-6 12 0z" fill="#ffb35a" />
      </svg>
    ),
  },
  Science: {
    label: "Science",
    tint: "from-[#2e7d5b]/30 to-[#2e7d5b]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <path d="M16 4h8M18 4v11L8 32c-1 2 0 4 3 4h18c3 0 4-2 3-4L22 15V4" fill="#5fd18f" fillOpacity=".25" stroke="#5fd18f" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M11 28h18l3 5c0 1-1 2-2 2H10c-1 0-2-1-2-2z" fill="#5fd18f" />
        <circle cx="18" cy="22" r="2" fill="#fff" />
      </svg>
    ),
  },
  Space: {
    label: "Space",
    tint: "from-[#1f6fb2]/35 to-[#1f6fb2]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <path d="M20 4c6 5 8 12 6 20h-12c-2-8 0-15 6-20z" fill="#e8eef8" />
        <circle cx="20" cy="15" r="3" fill="#1f6fb2" />
        <path d="M14 24l-5 6 6-1zM26 24l5 6-6-1z" fill="#ff6b57" />
        <path d="M17 26h6l-3 8z" fill="#ffb35a" />
      </svg>
    ),
  },
  Inventions: {
    label: "Inventions",
    tint: "from-[#ffd36d]/25 to-[#ffd36d]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <circle cx="20" cy="16" r="10" fill="#ffd36d" />
        <rect x="15" y="25" width="10" height="7" rx="2" fill="#bfae9c" />
        <path d="M17 18l3-5 3 5" fill="none" stroke="#c27a14" strokeWidth="2" />
        <path d="M20 1v3M7 6l2 2M33 6l-2 2" stroke="#ffd36d" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  Maths: {
    label: "Maths",
    tint: "from-[#8b3fa8]/30 to-[#8b3fa8]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <ellipse cx="20" cy="20" rx="9" ry="13" fill="none" stroke="#d9a7ee" strokeWidth="5" />
        <path d="M4 8h6M7 5v6M30 32h6" stroke="#f2b544" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  Sports: {
    label: "Sports",
    tint: "from-[#ff8a1e]/30 to-[#ff8a1e]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <path d="M28 5l5 5-17 17-5-5z" fill="#e8c38a" />
        <path d="M11 22l5 5-5 6-6-6z" fill="#8a5a2a" />
        <circle cx="30" cy="30" r="5" fill="#e8322a" />
        <path d="M27 28c2 1 4 3 5 5" stroke="#fff" strokeWidth="1.2" fill="none" />
      </svg>
    ),
  },
  Movies: {
    label: "Movies",
    tint: "from-[#ff6b57]/30 to-[#ff6b57]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <rect x="5" y="15" width="30" height="20" rx="3" fill="#2a1d2c" stroke="#ff6b57" strokeWidth="2" />
        <path d="M5 15l28-8 2 6-28 8z" fill="#f7efe4" />
        <path d="M11 13l4 5M19 11l4 5M27 9l4 5" stroke="#2a1d2c" strokeWidth="2.5" />
      </svg>
    ),
  },
  Tech: {
    label: "Tech",
    tint: "from-[#3fa9c8]/30 to-[#3fa9c8]/5",
    icon: (
      <svg width="34" height="34" viewBox="0 0 40 40">
        <rect x="11" y="4" width="18" height="32" rx="4" fill="#2a1d2c" stroke="#7fd3ea" strokeWidth="2.5" />
        <rect x="14" y="9" width="12" height="18" rx="1.5" fill="#7fd3ea" fillOpacity=".35" />
        <circle cx="20" cy="31" r="1.8" fill="#7fd3ea" />
      </svg>
    ),
  },
};

// Topic tiles (filter) + search + illustrated chat cards. Right column ke liye `aside` aata hai.
export default function ChatList({ chats, aside }: { chats: Chat[]; aside?: ReactNode }) {
  const filters: Filter[] = ["Sab", ...categories.filter((c) => chats.some((x) => x.category === c))];
  const [active, setActive] = useState<Filter>("Sab");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = (hi: string, en: string, hd?: string) => pick(lang, hi, en, hd);
  const tile = (f: Filter) => pick(lang, TILES[f].label, TILES[f].en ?? TILES[f].label);
  const g = (c: Chat) => (lang === "en" && c.en ? c.en.group : lang === "hd" && c.hd ? c.hd.group : c.group);

  const query = q.trim().toLowerCase();
  const list = chats.filter(
    (c) =>
      (active === "Sab" || c.category === active) &&
      (!query || `${c.group} ${c.hook} ${c.en?.group ?? ""} ${c.en?.hook ?? ""} ${c.hd?.group ?? ""} ${c.members.map((m) => m.name).join(" ")}`.toLowerCase().includes(query)),
  );

  // Pagination: sirf 10 chats ek page pe
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = list.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  function goTo(p: number) {
    setPage(p);
    listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* ---------- Topic tiles ---------- */}
      <section aria-labelledby="topics" className="flex flex-col gap-3">
        <h2 id="topics" className="flex items-center gap-2 px-5 font-display text-lg font-bold lg:text-[22px] lg:px-0">
          🧭 {t("Topic se itihaas dhoondo", "Explore by topic")}
        </h2>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(140px,1fr))] lg:px-0">
          {filters.map((f) => {
            const t = TILES[f];
            const on = active === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setActive(f);
                  setPage(1);
                }}
                className={`flex min-h-16 shrink-0 cursor-pointer items-center gap-3 rounded-2xl border bg-night/75 bg-gradient-to-br px-4 backdrop-blur-md text-left text-sm font-semibold transition hover:-translate-y-0.5 ${t.tint} ${
                  on ? "border-gold shadow-[0_0_0_3px_rgb(242_181_68/0.2)]" : "border-white/10 hover:border-white/25"
                }`}
              >
                <span aria-hidden className="shrink-0">
                  {t.icon}
                </span>
                <span className="pr-2 whitespace-nowrap">{tile(f)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---------- Popular chats + right column ---------- */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-6">
        <section ref={listTop} aria-labelledby="popular" className="flex min-w-0 scroll-mt-6 flex-col gap-3">
          <div className="flex flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-0">
            <h2 id="popular" className="font-display text-lg font-bold lg:text-[22px]">
              🔥 {active === "Sab" ? t("Popular chats", "Popular chats") : tile(active)}{" "}
              <span className="text-base font-semibold text-dusk">({list.length})</span>
            </h2>
            <label className="relative block sm:w-64">
              <span className="sr-only">{t("Chat dhoondo", "Search chats")}</span>
              <svg className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-dusk" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Newton, Pluto, cricket..."
                className="min-h-11 w-full rounded-2xl border border-white/15 bg-night/80 pr-4 pl-10 backdrop-blur-md text-base text-white outline-none placeholder:text-dusk/70 focus:border-gold"
              />
            </label>
          </div>

          <ul className="grid grid-cols-2 gap-3.5 px-5 sm:grid-cols-3 xl:grid-cols-4 lg:px-0">
            {shown.map((c, i) => (
              <li key={c.slug} className="reveal" style={{ "--i": i } as React.CSSProperties}>
                <Tilt className="rounded-[20px]">
                  <Link
                    href={`/chat/${c.slug}`}
                    className="relative block h-56 overflow-hidden rounded-[20px] border border-gold/35 transition hover:border-gold"
                  >
                    <CardArt chat={c} />
                    {c.trending && (
                      <span className={`absolute top-2.5 left-2.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${c.aiMade ? "bg-[#ff5a4a] text-white" : "bg-[#f2a52a] text-[#2a1606]"}`}>
                        {c.aiMade ? <L hi="LIVE" en="LIVE" hd="लाइव" /> : <L hi="Trending" en="Trending" />}
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/85 to-transparent px-3.5 pt-10 pb-3">
                      <span className="line-clamp-2 font-display text-[17px] leading-tight font-bold">{g(c)}</span>
                      <span className="block truncate text-xs text-[#e0cfbb]">
                        {TILES[c.category] ? tile(c.category) : c.category} · <Era e={c.era} />
                      </span>
                    </span>
                  </Link>
                </Tilt>
              </li>
            ))}
            {list.length === 0 && (
              <li className="col-span-full rounded-3xl border border-white/10 bg-night/80 p-8 text-center text-dusk backdrop-blur-md">
                {t("Koi chat nahi mila 🤔 Kuch aur dhoondo!", "No chats found 🤔 Try something else!")}
              </li>
            )}
          </ul>

          {pages > 1 && <Pagination page={current} pages={pages} onGo={goTo} />}
        </section>

        {aside && <div className="order-first flex flex-col gap-4 px-5 lg:sticky lg:top-6 lg:order-none lg:self-start lg:px-0">{aside}</div>}
      </div>
    </>
  );
}

// Page numbers: ← 1 … 4 5 6 … 11 →
function Pagination({ page, pages, onGo }: { page: number; pages: number; onGo: (p: number) => void }) {
  const t = useT();
  const nums: (number | "…")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const btn = "flex h-11 min-w-11 items-center justify-center rounded-xl px-3 text-sm font-semibold transition";

  return (
    <nav aria-label={t("Chats ke pages", "Chat pages", "चैट के पेज")} className="mt-2 flex flex-wrap items-center justify-center gap-2 px-5 lg:px-0">
      <button
        type="button"
        onClick={() => onGo(page - 1)}
        disabled={page === 1}
        className={`${btn} border border-white/15 bg-night/80 backdrop-blur-md hover:border-gold disabled:cursor-not-allowed disabled:opacity-35`}
      >
        ← <span className="ml-1 hidden sm:inline">{t("Pichhle", "Previous", "पिछले")}</span>
      </button>
      {nums.map((n, i) =>
        n === "…" ? (
          <span key={`dots-${i}`} className="px-1 text-dusk" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onGo(n)}
            aria-current={n === page ? "page" : undefined}
            className={`${btn} ${
              n === page
                ? "bg-gradient-to-b from-[#ffd36d] to-[#f2a52a] text-[#2a1606] shadow-[0_0_0_3px_rgb(242_181_68/0.2)]"
                : "border border-white/15 bg-night/80 backdrop-blur-md hover:border-gold"
            }`}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onGo(page + 1)}
        disabled={page === pages}
        className={`${btn} border border-white/15 bg-night/80 backdrop-blur-md hover:border-gold disabled:cursor-not-allowed disabled:opacity-35`}
      >
        <span className="mr-1 hidden sm:inline">{t("Agle", "Next", "अगले")}</span> →
      </button>
      <p className="w-full text-center text-xs text-dusk">
        <L hi="Page" en="Page" /> {page} / {pages}
      </p>
    </nav>
  );
}
