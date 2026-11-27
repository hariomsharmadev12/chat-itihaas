import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/lang";
import MiniCard from "@/components/MiniCard";
import { getWeeklyTop } from "@/lib/store";

export const metadata: Metadata = {
  title: "Top creators",
  description: "The week's most-liked creators and chats on Chat Itihaas.",
  alternates: { canonical: "/top" },
};

// 👑 Leaderboard: pichhle 7 din ke top creators aur top chats (likes se)
export default async function TopPage() {
  const { creators, chats } = await getWeeklyTop();
  const medal = ["🥇", "🥈", "🥉"];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),24px)] pb-10 lg:px-10 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none font-extrabold lg:text-5xl">
            <L hi="Is hafte ke top 👑" en="Top this week 👑" />
          </h1>
          <p className="mt-2 text-white/70">
            <L hi="Pichhle 7 din ke chats, jinpe sabse zyada ❤️ aaye" en="Chats from the last 7 days with the most ❤️" />
          </p>
        </div>
        <Link href="/profile?tab=saved" className="glass min-h-11 rounded-2xl px-4 py-2.5 font-semibold hover:bg-white/10">
          🔖 <L hi="Mere saved" en="My saved" />
        </Link>
      </header>

      {creators.length === 0 ? (
        <p className="glass rounded-2xl p-6 text-center text-white/70">
          <L hi="Is hafte abhi koi creator nahi. Pehle tum ban jao!" en="No creators this week yet. Be the first!" />{" "}
          <Link href="/banao" className="font-semibold text-gold">
            <L hi="Chat banao →" en="Create a chat →" />
          </Link>
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-xl font-bold"><L hi="Top creators" en="Top creators" /></h2>
            <ol className="flex flex-col gap-2">
              {creators.map((c, i) => (
                <li key={c.name}>
                  <Link href={`/u/${c.name}`} className="glass flex items-center gap-3 rounded-2xl bg-night/70 p-3.5 transition hover:bg-white/10">
                    <span className="w-8 text-center font-display text-xl font-extrabold text-gold">{medal[i] ?? i + 1}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#ffcf6b] to-gold-deep font-display font-extrabold text-ink">
                      {c.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">@{c.name}</span>
                      <span className="block truncate text-xs text-dusk">
                        <L hi="Best" en="Best" />: <L hi={c.best.group} en={c.best.en?.group ?? c.best.group} hd={c.best.hd?.group ?? c.best.group} />
                      </span>
                    </span>
                    <span className="text-right text-sm">
                      <span className="block font-bold tabular-nums">❤️ {c.likes}</span>
                      <span className="text-xs text-dusk">{c.chats} <L hi="chats" en="chats" /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-xl font-bold"><L hi="Top chats" en="Top chats" /></h2>
            <ol className="flex flex-col gap-2">
              {chats.map((c, i) => (
                <li key={c.slug}>
                  <MiniCard chat={c} rank={i + 1} />
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </main>
  );
}
