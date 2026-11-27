import type { Metadata } from "next";
import Link from "next/link";
import CommunityFeed from "@/components/CommunityFeed";
import { L } from "@/components/lang";
import { getChallengeData, getCommunity } from "@/lib/store";

export const metadata: Metadata = {
  title: "Community chats",
  description: "Funny history chats made by people: roasts, remixes and daily challenges. Follow creators and comment.",
  alternates: { canonical: "/log" },
};

// 👥 Logon ke chats: users ke banaye chats. Upar stories, phir Trending / Naye.
export default async function LogPage() {
  const { trending, fresh, stories, creators } = await getCommunity();
  const { today, entries } = await getChallengeData();

  return (
    <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 pb-8 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-4 px-5 pt-[max(env(safe-area-inset-top),24px)] sm:flex-row sm:items-end sm:justify-between lg:px-0 lg:pt-0">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#ff7ab6] uppercase">
            {creators} <L hi="creators" en="creators" /> · {trending.length} <L hi="chats" en="chats" />
          </p>
          <h1 className="mt-1 font-display text-[28px] leading-none font-extrabold lg:text-5xl">
            👥 <L hi="Logon ke chats" en="Community" />
          </h1>
          <p className="mt-2 max-w-xl text-[#e7d8c6]">
            <L
              hi="Logon ke banaye funny chats. Like karo, comment mein roast karo, remix banao, follow karo."
              en="Funny chats made by people. Like, roast in the comments, remix, follow."
            />
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/swipe?mode=log" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-white/10 px-5 font-semibold hover:bg-white/20 sm:flex-none">
            ▶ <L hi="Reels" en="Reels" />
          </Link>
          <Link href="/banao" className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-saffron px-5 font-semibold text-ink sm:flex-none">
            ✍️ <L hi="Chat daalo" en="Post a chat" />
          </Link>
        </div>
      </header>

      {/* Stories: pichhle 24 ghante mein post karne wale (Insta jaisa) */}
      <section aria-label="Posted today" className="no-scrollbar flex gap-4 overflow-x-auto px-5 lg:px-0">
        <Link href="/banao" className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
          <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-dashed border-white/30 text-2xl">＋</span>
          <span className="w-full truncate text-center text-xs text-white/80">
            <L hi="Tumhara" en="Yours" />
          </span>
        </Link>
        {stories.map((s) => (
          <Link key={s.name} href={`/swipe?u=${s.name}&c=${s.slug}`} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
            <span className="rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] p-[3px]">
              <span
                className="flex h-[62px] w-[62px] items-center justify-center rounded-full border-[3px] border-night text-2xl font-bold"
                style={{ background: s.look?.color || "#d48a1e" }}
              >
                {s.look?.avatar || s.name.slice(0, 2).toUpperCase()}
              </span>
            </span>
            <span className="w-full truncate text-center text-xs text-white/80">@{s.name}</span>
          </Link>
        ))}
        {stories.length === 0 && (
          <p className="self-center text-sm text-dusk">
            <L hi="Aaj abhi kisi ne post nahi kiya. Pehle tum! 🔥" en="Nobody has posted today. Be the first! 🔥" />
          </p>
        )}
      </section>

      <Link
        href="/challenge"
        className="mx-4 flex items-center gap-3 rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/15 to-transparent px-4 py-3 backdrop-blur lg:mx-0"
      >
        <span className="text-3xl">🎯</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-widest text-gold uppercase">
            <L hi="Aaj ka challenge" en="Today's challenge" /> · {entries.length} <L hi="entries" en="entries" />
          </span>
          <span className="block truncate font-semibold">
            <L hi={today.title} en={today.titleEn} hd={today.titleHd} />
          </span>
        </span>
        <span className="text-gold">→</span>
      </Link>

      <CommunityFeed trending={trending} fresh={fresh} />
    </main>
  );
}
