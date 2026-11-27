import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/lang";
import MiniCard from "@/components/MiniCard";
import { getChallengeData } from "@/lib/store";

export const metadata: Metadata = {
  title: "Today's challenge",
  description: "A new topic every day. Make a funny history group chat; the one with the most likes wins.",
  alternates: { canonical: "/challenge" },
};

// 🎯 Roz ek topic. Sab us pe chat banate hain, sabse zyada ❤️ wala jeetta hai.
export default async function ChallengePage() {
  const { today, entries, yesterday, winner } = await getChallengeData();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),24px)] pb-10 lg:px-10 lg:py-12">
      <header className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/20 via-coral/10 to-transparent p-6">
        <span aria-hidden className="bob absolute -top-2 right-4 text-7xl opacity-80">
          🎯
        </span>
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">
          <L hi="Aaj ka challenge" en="Today's challenge" />
        </p>
        <h1 className="mt-2 max-w-[85%] font-display text-3xl leading-tight font-extrabold lg:text-4xl">
          <L hi={today.title} en={today.titleEn} hd={today.titleHd} />
        </h1>
        <p className="mt-2 text-white/75">
          <L hi="Characters ka idea" en="Character ideas" />: {today.hint}
        </p>
        <Link href="/banao?challenge=1" className="mt-5 inline-flex min-h-13 items-center rounded-2xl bg-saffron px-6 font-display text-lg font-bold text-ink">
          <L hi="Main bhi banaunga ✍️" en="I'm in ✍️" />
        </Link>
        <p className="mt-3 text-xs text-dusk">
          <L hi="Raat 12 baje tak jiske chat pe sabse zyada ❤️, woh kal ka winner 👑" en="Most ❤️ by midnight becomes tomorrow's winner 👑" />
        </p>
      </header>

      {winner && (
        <section className="flex flex-col gap-2">
          <h2 className="font-display text-xl font-bold">
            👑 <L hi="Kal ka winner" en="Yesterday's winner" /> · <L hi={yesterday.title} en={yesterday.titleEn} hd={yesterday.titleHd} />
          </h2>
          <MiniCard chat={winner} />
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-bold">
          <L hi="Aaj ki entries" en="Today's entries" /> ({entries.length})
        </h2>
        {entries.length ? (
          <ol className="flex flex-col gap-2">
            {entries.map((c, i) => (
              <li key={c.slug}>
                <MiniCard chat={c} rank={i + 1} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="glass rounded-2xl p-6 text-center text-white/70">
            <L hi="Abhi koi entry nahi. Pehli entry tumhari ho sakti hai 🔥" en="No entries yet. Yours could be the first 🔥" />
          </p>
        )}
      </section>
    </main>
  );
}
