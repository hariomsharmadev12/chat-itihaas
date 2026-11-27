import Link from "next/link";
import { Era, L } from "./lang";

// 📺 Ek series ka card
export default function SeriesCard({ s }: { s: { id: string; icon: string; hi: string; en: string; hd: string; count: number; from: string; to: string } }) {
  return (
    <div className="relative flex h-full flex-col gap-3 overflow-hidden rounded-3xl bg-gradient-to-br from-[#3a2010]/90 to-night/90 p-5 ring-1 ring-gold/25 backdrop-blur">
      <span aria-hidden className="absolute -right-4 -bottom-6 text-[100px] opacity-20">
        {s.icon}
      </span>
      <span className="text-4xl">{s.icon}</span>
      <div>
        <h2 className="font-display text-xl font-extrabold">
          <L hi={s.hi} en={s.en} hd={s.hd} />
        </h2>
        <p className="text-sm text-dusk">
          {s.count} <L hi="episodes" en="episodes" hd="एपिसोड" /> · <Era e={s.from} /> → <Era e={s.to} />
        </p>
      </div>
      <div className="relative mt-auto flex gap-2">
        <Link href={`/swipe?series=${s.id}`} className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-saffron font-semibold text-ink">
          ▶ <L hi="Shuru karo" en="Play" hd="शुरू करो" />
        </Link>
        <Link href={`/series/${s.id}`} className="flex min-h-11 items-center rounded-xl bg-white/10 px-4 font-semibold hover:bg-white/20">
          <L hi="Episodes" en="Episodes" hd="एपिसोड" />
        </Link>
      </div>
    </div>
  );
}
