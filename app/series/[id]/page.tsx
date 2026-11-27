import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/ChatLine";
import { Era, L } from "@/components/lang";
import { SERIES } from "@/lib/series";
import { getSeries } from "@/lib/store";

export function generateStaticParams() {
  return SERIES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/series/[id]">): Promise<Metadata> {
  const { id } = await params;
  const s = SERIES.find((x) => x.id === id);
  return { title: s ? s.en : "Series" };
}

// 📺 Ek series: saare episodes (purane se naye)
export default function SeriesDetail({ params }: PageProps<"/series/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-40 w-full max-w-3xl animate-pulse rounded-3xl bg-white/5" />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: PageProps<"/series/[id]">["params"] }) {
  const { id } = await params;
  const s = await getSeries(id);
  if (!s) notFound();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),56px)] pb-10 lg:px-10 lg:py-10">
      <Link href="/series" className="text-sm font-semibold text-gold">
        ← <L hi="Saari series" en="All series" hd="सारी सीरीज़" />
      </Link>
      <header className="flex items-center gap-4">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 text-5xl">{s.icon}</span>
        <div>
          <h1 className="font-display text-3xl font-extrabold lg:text-4xl">
            <L hi={s.hi} en={s.en} hd={s.hd} />
          </h1>
          <p className="text-dusk">
            {s.episodes.length} <L hi="episodes" en="episodes" hd="एपिसोड" />
          </p>
        </div>
      </header>
      <Link href={`/swipe?series=${s.id}`} className="flex min-h-13 items-center justify-center rounded-2xl bg-saffron font-display text-lg font-bold text-ink">
        ▶ <L hi="Episode 1 se shuru karo" en="Play from episode 1" hd="एपिसोड 1 से शुरू करो" />
      </Link>
      <ol className="flex flex-col gap-2">
        {s.episodes.map((c, i) => (
          <li key={c.slug}>
            <Link href={`/swipe?series=${s.id}&c=${c.slug}`} className="flex items-center gap-3 rounded-2xl bg-night/75 p-3 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/10">
              <span className="w-10 shrink-0 text-center font-display text-sm font-bold text-gold">
                <L hi="Ep" en="Ep" /> {i + 1}
              </span>
              <Avatar label={c.members[0].short} color={c.cover} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">
                  <L hi={c.group} en={c.en?.group ?? c.group} hd={c.hd?.group ?? c.group} />
                </span>
                <span className="block truncate text-sm text-white/60">
                  <Era e={c.era} /> · <L hi={c.hook} en={c.en?.hook ?? c.hook} hd={c.hd?.hook ?? c.hook} />
                </span>
              </span>
              <span aria-hidden className="text-gold">
                ▶
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
