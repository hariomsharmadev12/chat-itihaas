import type { Metadata } from "next";
import Link from "next/link";
import ChatList from "@/components/ChatList";
import ContinueCard from "@/components/ContinueCard";
import NewToday from "@/components/NewToday";
import { L } from "@/components/lang";
import SeriesCard from "@/components/SeriesCard";
import { getFactsSections, getFeaturedChat, getSeriesList } from "@/lib/store";

export const metadata: Metadata = {
  title: "History & science facts as funny chats",
  description: "Real stories from history, science, space and today's news as funny WhatsApp-style group chats. Every chat ends with a real fact and its source.",
  alternates: { canonical: "/facts" },
};

// 📜 Facts: AI factory ke chats + hamare haath se likhe. Har chat ke end mein Asli Fact.
export default async function FactsPage() {
  const { section, popular } = await getFactsSections();
  const featured = await getFeaturedChat();
  const series = await getSeriesList();

  return (
    <main className="mx-auto flex w-full max-w-[1240px] flex-col gap-7 pb-8 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-4 px-5 pt-[max(env(safe-area-inset-top),24px)] sm:flex-row sm:items-end sm:justify-between lg:px-0 lg:pt-0">
        <div>
          <p className="text-xs font-bold tracking-widest text-gold uppercase">
            <L hi="Asli kisse, funny chats" en="Real stories, funny chats" />
          </p>
          <h1 className="mt-1 font-display text-[28px] leading-none font-extrabold lg:text-5xl">
            📜 <L hi="Facts" en="Facts" />
          </h1>
          <p className="mt-2 max-w-xl text-[#e7d8c6]">
            <L
              hi="Itihaas, science aur aaj ki khabrein. Hamari team ke likhe chats. Har chat ke end mein ✅ Asli Fact + source."
              en="History, science and today's news, written by our team. Every chat ends with a ✅ real fact + source."
              hd="इतिहास, विज्ञान और आज की ख़बरें। हमारी टीम की लिखी चैट। हर चैट के आख़िर में ✅ असली तथ्य + स्रोत।"
            />
          </p>
        </div>
        <Link
          href="/swipe?mode=facts"
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-saffron px-6 font-semibold text-ink sm:self-auto"
        >
          ▶ <L hi="Reels mein padho" en="Read as Reels" />
        </Link>
      </header>

      {/* 📖 Exam mode + 🕰️ Timeline */}
      <div className="mx-4 grid gap-3 sm:grid-cols-2 lg:mx-0">
        <Link
          href="/exam"
          className="flex items-center gap-4 rounded-3xl border border-[#6ea2ff]/30 bg-gradient-to-r from-[#16264a]/90 to-night/80 p-4 backdrop-blur"
        >
          <span className="text-4xl">📖</span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold">
              <L
                hi="Exam mode: Class 10 + UPSC"
                en="Exam mode: Class 10 + UPSC"
                hd="एग्ज़ाम मोड: क्लास 10 + UPSC"
              />
            </span>
            <span className="block text-sm text-white/70">
              <L
                hi="Syllabus ke topics, funny chats mein"
                en="Syllabus topics as funny chats"
                hd="सिलेबस के टॉपिक, मज़ेदार चैट में"
              />
            </span>
          </span>
          <span className="text-[#8fb6ff]">→</span>
        </Link>
        <Link
          href="/timeline"
          className="flex items-center gap-4 rounded-3xl border border-gold/30 bg-gradient-to-r from-[#3a2410]/90 to-night/80 p-4 backdrop-blur"
        >
          <span className="text-4xl">🕰️</span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold">
              <L hi="Timeline" en="Timeline" />
            </span>
            <span className="block text-sm text-white/70">
              <L
                hi="Saare chats saal ke hisaab se, BC se aaj tak"
                en="Every chat in order of time, BC to today"
                hd="सारी चैट साल के हिसाब से, ईसा पूर्व से आज तक"
              />
            </span>
          </span>
          <span className="text-gold">→</span>
        </Link>
      </div>

      {/* 📺 Series */}
      {series.length > 0 && (
        <section aria-labelledby="series" className="flex flex-col gap-3">
          <div className="flex items-end justify-between px-4 lg:px-0">
            <h2
              id="series"
              className="font-display text-lg font-bold lg:text-[22px]"
            >
              📺{" "}
              <L
                hi="Series (episode by episode)"
                en="Series (episode by episode)"
                hd="सीरीज़ (एपिसोड दर एपिसोड)"
              />
            </h2>
            <Link href="/series" className="text-sm font-semibold text-gold">
              <L hi="Sab dekho →" en="See all →" hd="सब देखो →" />
            </Link>
          </div>
          <ul className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-4 pb-2 lg:px-0">
            {series.map((s) => (
              <li key={s.id} className="w-[260px] shrink-0 snap-start">
                <SeriesCard s={s} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {section && <NewToday section={section} />}

      <ChatList
        chats={popular}
        aside={
          <>
            <h2 className="font-display text-lg font-bold lg:text-[22px]">
              📖 <L hi="Jahan chhoda tha" en="Continue reading" />
            </h2>
            <ContinueCard />
            <div className="rounded-3xl border-2 border-[#f2a52a] bg-paper p-4 text-ink">
              <p className="text-[13px] font-bold tracking-wide text-[#9a5a00]">
                ✅ <L hi="AAJ KA ASLI FACT" en="TODAY'S REAL FACT" />
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">
                <L
                  hi={featured.fact.text}
                  en={featured.en?.fact || featured.fact.text}
                  hd={featured.hd?.fact || featured.fact.text}
                />
              </p>
              <Link
                href={`/chat/${featured.slug}`}
                className="mt-2 inline-block text-xs font-semibold text-[#9a5a00] underline underline-offset-2"
              >
                <L hi="Iska chat padho →" en="Read its chat →" />
              </Link>
            </div>
          </>
        }
      />
    </main>
  );
}
