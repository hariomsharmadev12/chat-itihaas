// 📅 Aaj ke din: aaj ki tareekh pe itihaas mein kya hua (Wikipedia se, roz naya)
import Link from "next/link";
import { getOnThisDay } from "@/lib/onthisday";
import { L } from "./lang";

export default async function OnThisDay() {
  const otd = await getOnThisDay();
  if (!otd.events.length) return null;
  return (
    <section aria-labelledby="otd" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-2 px-4 lg:px-0">
        <div>
          <h2 id="otd" className="font-display text-lg font-bold lg:text-[22px]">
            📅 <L hi="Aaj ke din" en="On this day" hd="आज के दिन" /> · <L hi={otd.labelHi} en={otd.label} hd={otd.labelHd} />
          </h2>
          <p className="text-sm text-dusk">
            <L hi="Isi tareekh pe itihaas mein kya hua. Pasand aaye toh iska chat banao ✍️" en="What happened on this date in history. Like one? Turn it into a chat ✍️" hd="इसी तारीख़ पर इतिहास में क्या हुआ। पसंद आए तो इसकी चैट बनाओ ✍️" />
          </p>
        </div>
        <Link href="/timeline" className="text-sm font-semibold text-gold hover:underline">
          <L hi="Timeline dekho →" en="See the timeline →" hd="टाइमलाइन देखो →" />
        </Link>
      </div>
      <ol className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
        {otd.events.map((e) => {
          const hi = e.hi || e.text;
          return (
            <li key={`${e.year}-${e.text.slice(0, 20)}`} className="w-[70%] shrink-0 snap-start sm:w-[260px] lg:w-auto">
              <article className="relative flex h-full flex-col gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-[#2a1d2c]/90 to-night/90 p-4 ring-1 ring-gold/25 backdrop-blur">
                <span aria-hidden className="pointer-events-none absolute -right-2 -bottom-4 font-display text-[64px] leading-none font-extrabold text-white/[0.04]">
                  {e.year}
                </span>
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-gold">{e.year < 0 ? `${-e.year} BC` : e.year}</span>
                  {e.ago !== undefined && e.ago > 0 && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-dusk">
                      <L hi={`${e.ago} saal pehle`} en={`${e.ago} years ago`} hd={`${e.ago} साल पहले`} />
                    </span>
                  )}
                </p>
                <p className="line-clamp-5 text-sm leading-snug text-[#efe2d2]">
                  <L hi={hi} en={e.text} hd={e.hd || hi} />
                </p>
                <div className="relative mt-auto flex items-center gap-3 pt-1 text-sm font-semibold">
                  <Link href={`/banao?idea=${encodeURIComponent(`${e.year}: ${e.text}`)}`} className="rounded-lg bg-saffron px-3 py-1.5 text-ink">
                    ✍️ <L hi="Chat banao" en="Make a chat" hd="चैट बनाओ" />
                  </Link>
                  {e.url && (
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="text-dusk hover:text-white">
                      Wiki ↗
                    </a>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
