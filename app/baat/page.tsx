import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/lang";
import { CHARACTERS } from "@/lib/characters";

export const metadata: Metadata = {
  title: "Talk to history",
  description: "Chat with Newton, Einstein, Shah Jahan, Pluto or a T-Rex. Funny replies, real facts.",
  alternates: { canonical: "/baat" },
};

// 🤖 Kis se baat karni hai?
export default function BaatPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),56px)] pb-10 lg:px-10 lg:py-10">
      <header>
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">
          <L hi="Naya ✨ Seedhi baat" en="New ✨ Live chat" hd="नया ✨ सीधी बात" />
        </p>
        <h1 className="mt-1 font-display text-[28px] leading-none font-extrabold lg:text-5xl">
          <L hi="Itihaas se baat karo 💬" en="Talk to history 💬" hd="इतिहास से बात करो 💬" />
        </h1>
        <p className="mt-2 text-[#e7d8c6]">
          <L
            hi="Kisi ko bhi chuno aur seedha sawaal poochho. Jawab funny, par facts asli."
            en="Pick anyone and ask them anything. Funny answers, real facts."
            hd="किसी को भी चुनो और सीधे सवाल पूछो। जवाब मज़ेदार, पर तथ्य असली।"
          />
        </p>
      </header>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {CHARACTERS.map((c) => (
          <li key={c.id}>
            <Link
              href={`/baat/${c.id}`}
              className="group relative flex h-full flex-col items-center gap-2 overflow-hidden rounded-2xl bg-night/70 p-4 text-center ring-1 ring-white/10 backdrop-blur transition hover:-translate-y-1 hover:ring-gold/50 lg:p-5"
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-16 opacity-40" style={{ background: `linear-gradient(180deg, ${c.color}, transparent)` }} />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full text-3xl ring-2 ring-white/20 transition group-hover:scale-105 lg:h-20 lg:w-20 lg:text-4xl" style={{ background: c.color }}>
                {c.emoji}
              </span>
              <span className="relative font-display text-base leading-tight font-bold lg:text-lg">
                <L hi={c.name} en={c.name} hd={c.hd} />
              </span>
              <span className="relative text-xs text-dusk">{c.yearsL ? <L hi={c.yearsL.hi} en={c.yearsL.en} hd={c.yearsL.hd} /> : c.years}</span>
              <span className="relative line-clamp-2 text-xs text-white/70 lg:text-sm">
                <L hi={c.who.hi} en={c.who.en} hd={c.who.hd} />
              </span>
              <span className="relative mt-auto rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">
                <L hi="Baat karo →" en="Chat →" hd="बात करो →" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-xs text-white/50">
        <L
          hi="🎭 Ye mazaak wali kalpana hai, asli logon ke asli shabd nahi. Exam ke liye facts kitaab se bhi check karo."
          en="🎭 This is playful role-play, not the real people's words. Double-check facts for exams."
          hd="🎭 ये मज़ाक वाली कल्पना है, असली लोगों के असली शब्द नहीं। परीक्षा के लिए तथ्य किताब से भी जाँचो।"
        />
      </p>
    </main>
  );
}
