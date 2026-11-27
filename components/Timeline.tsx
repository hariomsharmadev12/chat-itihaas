"use client";

// 🕰️ Timeline: chats saal ke hisaab se, daur (era) mein bante hue. Upar se category chuno.
import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, type Category } from "@/lib/chats";
import type { TimelineItem } from "@/lib/store";
import { catText, eraText } from "@/lib/i18n";
import { useLang, useT } from "./lang";

const ERAS: { id: string; from: number; hi: string; en: string; hd: string }[] = [
  { id: "bc", from: -100000, hi: "Isa se pehle", en: "Before Christ", hd: "ईसा पूर्व" },
  { id: "ancient", from: 0, hi: "Pracheen duniya", en: "Ancient world", hd: "प्राचीन दुनिया" },
  { id: "medieval", from: 1000, hi: "Madhyakaal", en: "Middle Ages", hd: "मध्यकाल" },
  { id: "empires", from: 1500, hi: "Badshahat aur Renaissance", en: "Empires & Renaissance", hd: "बादशाहत और पुनर्जागरण" },
  { id: "1800s", from: 1800, hi: "1800s: machine ka daur", en: "1800s: the machine age", hd: "1800 का दशक: मशीन का दौर" },
  { id: "1900", from: 1900, hi: "1900–1949: jung aur azaadi", en: "1900–1949: wars & freedom", hd: "1900–1949: जंग और आज़ादी" },
  { id: "1950", from: 1950, hi: "1950–1999: space aur computer", en: "1950–1999: space & computers", hd: "1950–1999: अंतरिक्ष और कंप्यूटर" },
  { id: "2000", from: 2000, hi: "2000 ke baad", en: "2000 onwards", hd: "2000 के बाद" },
];

const ICON: Record<Category, string> = { History: "🏛️", Science: "🔬", Space: "🚀", Inventions: "💡", Maths: "➗", Sports: "🏏", Movies: "🎬", Tech: "💻" };

function eraOf(year: number) {
  let e = ERAS[0];
  for (const x of ERAS) if (year >= x.from) e = x;
  return e;
}

function yearLabel(y: number) {
  return y < 0 ? `${-y} BC` : String(y);
}

export default function Timeline({ items }: { items: TimelineItem[] }) {
  const lang = useLang();
  const t = useT();
  const [cat, setCat] = useState<Category | "all">("all");
  const shown = useMemo(() => (cat === "all" ? items : items.filter((i) => i.category === cat)), [items, cat]);
  const groups = useMemo(() => {
    const out: { era: (typeof ERAS)[number]; list: TimelineItem[] }[] = [];
    for (const it of shown) {
      const era = eraOf(it.year);
      const last = out[out.length - 1];
      if (last?.era.id === era.id) last.list.push(it);
      else out.push({ era, list: [it] });
    }
    return out;
  }, [shown]);
  const used = new Set(items.map((i) => i.category));

  return (
    <div className="flex flex-col gap-5">
      {/* Category + daur pe jump */}
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 bg-night/85 px-4 pt-[max(env(safe-area-inset-top),8px)] pb-3 backdrop-blur-xl lg:static lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pr-28 lg:pr-0" role="group" aria-label={t("Category", "Category", "श्रेणी")}>
          {(["all", ...categories.filter((c) => used.has(c))] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${cat === c ? "bg-gold text-ink ring-gold" : "bg-white/5 text-[#e7d8c6] ring-white/10 hover:bg-white/10"}`}
            >
              {c === "all" ? t("Sab", "All", "सब") : `${ICON[c]} ${catText(c, lang)}`}
            </button>
          ))}
        </div>
        <nav aria-label={t("Daur pe jao", "Jump to era", "दौर पर जाओ")} className="no-scrollbar flex gap-1.5 overflow-x-auto text-xs">
          {groups.map(({ era, list }) => (
            <a key={era.id} href={`#era-${era.id}`} className="shrink-0 rounded-full bg-white/5 px-2.5 py-1 text-dusk hover:text-white">
              {yearLabel(list[0].year)}
            </a>
          ))}
        </nav>
      </div>

      {groups.length === 0 && <p className="text-dusk">{t("Is category mein abhi kuch nahi.", "Nothing in this category yet.", "इस श्रेणी में अभी कुछ नहीं।")}</p>}

      <ol className="relative flex flex-col gap-8">
        {/* Beech ki sunehri line */}
        <span aria-hidden className="absolute top-2 bottom-2 left-[52px] w-0.5 bg-gradient-to-b from-gold/70 via-gold/30 to-gold/70 lg:left-[76px]" />
        {groups.map(({ era, list }) => (
          <li key={era.id} id={`era-${era.id}`} className="flex scroll-mt-28 flex-col gap-3">
            <h2 className="relative z-[1] ml-[36px] self-start rounded-full bg-gold px-3 py-1 font-display text-sm font-bold text-ink shadow-[0_0_20px_rgb(242_181_68/0.4)] lg:ml-[58px] lg:text-base">
              {lang === "en" ? era.en : lang === "hd" ? era.hd : era.hi}
            </h2>
            <ol className="flex flex-col gap-3">
              {list.map((it) => {
                const loc = lang === "en" ? it.en : lang === "hd" ? it.hd : undefined;
                return (
                  <li key={it.slug} className="grid grid-cols-[44px_18px_1fr] items-start gap-x-1.5 lg:grid-cols-[64px_24px_1fr] lg:gap-x-2">
                    <span className="pt-3 text-right font-display text-[13px] leading-tight font-bold text-gold tabular-nums lg:text-base">{yearLabel(it.year)}</span>
                    <span aria-hidden className="relative z-[1] mt-4 h-3.5 w-3.5 justify-self-center rounded-full border-2 border-night ring-2 ring-gold/60" style={{ background: it.cover }} />
                    <Link
                      href={`/chat/${it.slug}`}
                      className="group flex min-w-0 items-start gap-3 rounded-2xl bg-night/70 p-3 ring-1 ring-white/10 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/10 hover:ring-gold/40"
                    >
                      <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: `${it.cover}55` }}>
                        {ICON[it.category]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-white group-hover:text-gold">{loc?.group || it.group}</span>
                        <span className="line-clamp-2 text-sm text-white/65">{loc?.hook || it.hook}</span>
                        <span className="mt-1 block text-xs text-dusk">
                          {eraText(it.era, lang)} · {catText(it.category, lang)}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
