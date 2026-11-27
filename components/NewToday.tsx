import Link from "next/link";
import { memberOf } from "@/lib/chats";
import { istTime, type NewSection } from "@/lib/store";
import CardArt from "./CardArt";
import { dateText } from "@/lib/i18n";
import { L } from "./lang";
import { SeenBadge } from "./Seen";
import Tilt from "./Tilt";

// "🆕 Aaj ke naye chats": AI factory ke aaj ke chats, side mein swipe hone wali line.
// Raat 12 baje ke baad ye apne aap "Popular chats" mein chale jaate hain.
export default function NewToday({ section }: { section: NewSection }) {
  const { chats, isToday, dayLabel } = section;

  return (
    <section aria-labelledby="new-today" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-2 px-4 lg:px-0">
        <div>
          <h2 id="new-today" className="flex items-center gap-2 font-display text-lg font-bold lg:text-[22px]">
            🆕 {isToday ? <L hi="Aaj ke naye chats" en="New today" /> : <L hi={`Naye chats · ${dayLabel}`} en={`New chats · ${dayLabel}`} hd={`नई चैट · ${dateText(dayLabel, "hd")}`} />}
            <span className="rounded-full bg-[#ff5a4a] px-2 py-0.5 font-sans text-xs font-bold text-white">{chats.length}</span>
          </h2>
          <p className="text-sm text-dusk">
            {isToday ? (
              <L hi="Garma-garam, aaj hi bane. Raat 12 baje ke baad ye Popular mein chale jaayenge ⏳" en="Fresh, made today. After midnight they move to Popular ⏳" hd="गरमा-गरम, आज ही बनी। रात 12 बजे के बाद ये पॉपुलर में चली जाएँगी ⏳" />
            ) : (
              <L hi="Aaj ke naye chats thodi der mein aayenge. Tab tak ye padho 👀" en="Today's chats are coming soon. Read these meanwhile 👀" />
            )}
          </p>
        </div>
      </div>

      <ul className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-1 pb-3 lg:gap-4 lg:px-0">
        {chats.map((c, i) => {
          const first = c.lines.find((l) => l.kind === "msg");
          return (
            <li key={c.slug} className="reveal w-[64%] shrink-0 snap-start sm:w-[260px] lg:w-[300px]" style={{ "--i": i } as React.CSSProperties}>
              <Tilt className="h-full rounded-[18px] lg:rounded-[22px]">
                <Link
                  href={`/chat/${c.slug}`}
                  className="relative flex h-[230px] flex-col justify-end overflow-hidden rounded-[18px] border-2 lg:h-[300px] lg:rounded-[22px] border-gold/50 shadow-[0_0_30px_rgb(242_150_40/0.25)] transition hover:border-gold"
                >
                  <CardArt chat={c} />
                  <span className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                    <SeenBadge slug={c.slug} />
                    <span className="rounded-full bg-night/80 px-2 py-0.5 text-[11px] font-semibold text-[#e0cfbb]">
                      {c.trending ? <>🔥 <L hi="Trending" en="Trending" /></> : <L hi="🏛️ Itihaas" en="🏛️ History" />}
                      {c.createdAt ? ` · ${istTime(c.createdAt)}` : ""}
                    </span>
                  </span>
                  <span className="relative flex flex-col gap-2 bg-gradient-to-t from-night via-night/90 to-transparent px-3 pt-10 pb-3 lg:gap-2.5 lg:px-4 lg:pt-14 lg:pb-4">
                    {first?.kind === "msg" && (
                      <span className="self-start rounded-2xl rounded-tl-md bg-white px-3 py-2 text-ink shadow-lg">
                        <span className="block text-[11px] font-semibold" style={{ color: memberOf(c, first.from).color }}>
                          {first.from}
                        </span>
                        <span className="line-clamp-2 text-[13px] leading-snug">
                          <L hi={first.text} en={c.en?.lines[c.lines.indexOf(first)] || first.text} hd={c.hd?.lines[c.lines.indexOf(first)] || first.text} />
                        </span>
                      </span>
                    )}
                    <span className="line-clamp-2 font-display text-base leading-tight font-bold lg:text-lg">
                      <L hi={c.group} en={c.en?.group ?? c.group} hd={c.hd?.group ?? c.group} />
                    </span>
                  </span>
                </Link>
              </Tilt>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
