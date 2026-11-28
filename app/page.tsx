import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import CommunityCard from "@/components/CommunityCard";
import Daily3 from "@/components/Daily3";
import HeroSlider from "@/components/HeroSlider";
import { ChallengeSlide, CommunitySlide, CreateSlide, FactSlide, IntroSlide, ReelsSlide, TalkSlide } from "@/components/HeroSlides";
import { CHARACTERS } from "@/lib/characters";
import HeroSunset from "@/components/HeroSunset";
import { L } from "@/components/lang";
import Logo from "@/components/Logo";
import NewToday from "@/components/NewToday";
import OnThisDay from "@/components/OnThisDay";
import { PushPrompt } from "@/components/Push";
import Tilt from "@/components/Tilt";
import { getChallengeData, getCommunity, getDaily3, getFactsSections, getFeaturedChat, getTodayLabel } from "@/lib/store";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  // Aaj ka Asli Fact: roz badalta hai (lib/store.ts > getFeaturedChat)
  const featured = await getFeaturedChat();
  const { section, popular } = await getFactsSections();
  const community = await getCommunity();
  const challenge = await getChallengeData();
  const today = await getTodayLabel();
  const daily = await getDaily3();
  const factCount = popular.length + (section?.isToday ? section.chats.length : 0);
  const userCount = community.trending.length;

  return (
    <main className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 pb-6 lg:gap-8 lg:px-8 lg:py-6 lg:pb-8">
      {/* ---------- Slider: Chat Itihaas kya hai, aaj ka fact, app ki khaas baatein (apne aap chalta hai) ---------- */}
      <section aria-label="Chat Itihaas" className="relative overflow-hidden border-gold/30 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)] lg:rounded-[26px] lg:border">
        <HeroSunset />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgb(18_12_22/0.15)_0px,rgb(18_12_22/0.55)_110px,#120c16_230px)] lg:bg-[linear-gradient(90deg,rgb(18_12_22/0.9)_0%,rgb(18_12_22/0.65)_38%,transparent_60%),linear-gradient(0deg,rgb(18_12_22/0.55),transparent_35%)]"
        />
        <p className="absolute top-[max(env(safe-area-inset-top),10px)] left-4 z-10 flex items-center gap-2 font-display text-lg font-extrabold text-gold lg:hidden">
          <Logo size={34} className="rounded-[10px]" />
          {/* Chhote phone pe sirf logo, taaki upar ke buttons se na takraye */}
          <span className="max-[379px]:sr-only">Chat Itihaas</span>
        </p>
        <div className="relative">
          <HeroSlider
            labels={[
              { hi: "Chat Itihaas kya hai", en: "What is Chat Itihaas", hd: "चैट इतिहास क्या है" },
              { hi: "Aaj ka Asli Fact", en: "Today's real fact", hd: "आज का असली तथ्य" },
              { hi: "Reels", en: "Reels", hd: "रील्स" },
              { hi: "Baat karo", en: "Talk to history", hd: "बात करो" },
              { hi: "Chat banao", en: "Create a chat", hd: "चैट बनाओ" },
              { hi: "Follow aur comments", en: "Follow and comments", hd: "फ़ॉलो और कमेंट" },
              { hi: "Aaj ka challenge", en: "Today's challenge", hd: "आज का चैलेंज" },
            ]}
            slides={[
              <IntroSlide key="intro" />,
              <FactSlide key="fact" chat={featured} today={today} />,
              <ReelsSlide key="reels" />,
              <TalkSlide key="talk" />,
              <CreateSlide key="create" />,
              <CommunitySlide key="community" />,
              <ChallengeSlide
                key="challenge"
                topic={<L hi={challenge.today.title} en={challenge.today.titleEn} hd={challenge.today.titleHd} />}
                entries={challenge.entries.length}
              />,
            ]}
          />
        </div>
      </section>

      {/* ---------- ☀️ Aaj ke 3 ---------- */}
      {daily.length === 3 && <Daily3 chats={daily} />}

      {/* ---------- 📅 Aaj ke din (itihaas mein) ---------- */}
      <OnThisDay />

      {/* ---------- 🔔 Roz yaad dilao (ek baar dikhta hai) ---------- */}
      <PushPrompt />

      {/* ---------- Do raaste: 📜 Facts | 👥 Logon ke ---------- */}
      <section aria-labelledby="choose" className="flex flex-col gap-3 px-4 lg:px-0">
        <h2 id="choose" className="font-display text-lg font-bold lg:text-[22px]">
          <L hi="Aaj kya padhoge?" en="What will you read today?" hd="आज क्या पढ़ोगे?" />
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:gap-4">
          <Portal
            href="/facts"
            reels="/swipe?mode=facts"
            icon="📜"
            title={<L hi="Facts" en="Facts" />}
            text={
              <L
                hi="Itihaas, science aur aaj ki khabrein. Hamari team ke chats, har ek ke saath Asli Fact ✅"
                en="History, science and today's news from our team, each with a real fact ✅"
                hd="इतिहास, विज्ञान और आज की ख़बरें। हमारी टीम की चैट, हर एक के साथ असली तथ्य ✅"
              />
            }
            count={<>{factCount} <L hi="chats" en="chats" /></>}
            tone="from-[#4a2a10]/90 via-[#2a1a14]/90 to-night/90 border-gold/45"
          />
          <Portal
            href="/log"
            reels="/swipe?mode=log"
            icon="👥"
            title={<L hi="Logon ke chats" en="Community chats" hd="लोगों की चैट" />}
            text={<L hi="Logon ke banaye funny chats: roast, remix aur challenge. Follow karo, comment karo 💬" en="Funny chats made by people: roasts, remixes and challenges. Follow and comment 💬" />}
            count={<>{userCount} <L hi="chats" en="chats" /> · {community.creators} <L hi="creators" en="creators" /></>}
            tone="from-[#3a1440]/90 via-[#24122e]/90 to-night/90 border-[#d62976]/45"
            faces={community.stories.slice(0, 5)}
          />
        </div>
      </section>

      {/* ---------- 💬 Itihaas se baat karo ---------- */}
      <section aria-labelledby="talk" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-4 lg:px-0">
          <h2 id="talk" className="font-display text-lg font-bold lg:text-[22px]">
            💬 <L hi="Itihaas se baat karo" en="Talk to history" hd="इतिहास से बात करो" />{" "}
            <span className="rounded-full bg-[#ff5a4a] px-2 py-0.5 align-middle font-sans text-[10px] font-bold text-white"><L hi="NEW" en="NEW" /></span>
          </h2>
          <Link href="/baat" className="text-sm font-semibold text-gold hover:underline">
            <L hi="Sab dekho →" en="See all →" hd="सब देखो →" />
          </Link>
        </div>
        <ul className="no-scrollbar flex gap-4 overflow-x-auto px-4 pb-1 lg:px-0">
          {CHARACTERS.map((c) => (
            <li key={c.id} className="shrink-0">
              <Link href={`/baat/${c.id}`} className="group flex w-[72px] flex-col items-center gap-1.5 text-center lg:w-20">
                <span className="rounded-full bg-gradient-to-tr from-[#ffd36d] to-[#ff6b57] p-[2.5px] transition group-hover:scale-105">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-night text-2xl lg:h-16 lg:w-16 lg:text-3xl" style={{ background: c.color }}>
                    {c.emoji}
                  </span>
                </span>
                <span className="line-clamp-2 text-[11px] leading-tight text-[#e7d8c6] lg:text-xs">
                  <L hi={c.name} en={c.name} hd={c.hd} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- 🆕 Aaj ke naye facts ---------- */}
      {section && <NewToday section={section} />}

      {/* ---------- 👥 Logon ke top chats ---------- */}
      {community.trending.length > 0 && (
        <section aria-labelledby="hot-log" className="flex flex-col gap-3 px-4 lg:px-0">
          <div className="flex items-end justify-between gap-2">
            <h2 id="hot-log" className="font-display text-lg font-bold lg:text-[22px]">
              🔥 <L hi="Logon ke hit chats" en="Community hits" />
            </h2>
            <Link href="/log" className="text-sm font-semibold text-gold hover:underline">
              <L hi="Sab dekho →" en="See all →" />
            </Link>
          </div>
          <ul className="grid gap-3 md:grid-cols-2 lg:gap-4 xl:grid-cols-3">
            {community.trending.slice(0, 3).map((c) => (
              <li key={c.slug}>
                <CommunityCard chat={c} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------- 🎯 Aaj ka challenge ---------- */}
      <section aria-label="Today's challenge" className="px-4 lg:px-0">
        <div className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-r from-[#3a1d14]/90 via-night/85 to-[#2a1430]/90 p-4 backdrop-blur sm:flex-row sm:items-center lg:gap-4 lg:rounded-3xl lg:p-6">
          <span aria-hidden className="bob absolute -top-3 -right-3 text-6xl opacity-30 sm:static sm:text-6xl sm:opacity-100">
            🎯
          </span>
          <div className="relative min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-widest text-gold uppercase">
              <L hi="Aaj ka challenge" en="Today's challenge" /> · {challenge.entries.length} <L hi="entries" en="entries" />
            </p>
            <h2 className="mt-1 font-display text-xl leading-tight font-extrabold lg:text-3xl">
              <L hi={challenge.today.title} en={challenge.today.titleEn} hd={challenge.today.titleHd} />
            </h2>
            <p className="mt-1 text-sm text-dusk">
              <L hi="Sabse zyada ❤️ wala chat kal ka winner 👑" en="The chat with the most ❤️ wins tomorrow 👑" />
            </p>
          </div>
          <div className="relative flex gap-2">
            <Link href="/banao?challenge=1" className="flex min-h-11 items-center rounded-xl bg-saffron px-4 text-sm font-semibold text-ink lg:min-h-12 lg:rounded-2xl lg:px-5 lg:text-base">
              <L hi="Chat banao ✍️" en="Create a chat ✍️" />
            </Link>
            <Link href="/challenge" className="flex min-h-11 items-center rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/15 lg:min-h-12 lg:rounded-2xl lg:px-5 lg:text-base">
              <L hi="Entries" en="Entries" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function Portal({
  href,
  reels,
  icon,
  title,
  text,
  count,
  tone,
  faces,
}: {
  href: string;
  reels: string;
  icon: string;
  title: ReactNode;
  text: ReactNode;
  count: ReactNode;
  tone: string;
  faces?: { name: string; look?: { avatar: string; color: string } }[];
}) {
  return (
    <Tilt max={6} className="rounded-2xl lg:rounded-3xl">
      <div className={`relative flex h-full flex-col gap-2.5 overflow-hidden rounded-2xl border bg-gradient-to-br p-3.5 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md lg:gap-3 lg:rounded-3xl lg:p-6 ${tone}`}>
        <span aria-hidden className="bob absolute -right-3 -bottom-4 text-[70px] leading-none opacity-20 lg:text-[110px]">
          {icon}
        </span>
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-xl lg:h-14 lg:w-14 lg:rounded-2xl lg:text-3xl">{icon}</span>
          <div>
            <h3 className="font-display text-lg leading-tight font-extrabold lg:text-2xl lg:leading-none">{title}</h3>
            <p className="mt-1 text-xs font-semibold text-dusk">{count}</p>
          </div>
        </div>
        <p className="relative hidden text-[15px] text-[#e7d8c6] lg:block">{text}</p>
        {faces && faces.length > 0 && (
          <div className="relative hidden items-center gap-2 lg:flex">
            <span className="flex -space-x-2">
              {faces.map((f) => (
                <span
                  key={f.name}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-night text-xs font-bold"
                  style={{ background: f.look?.color || "#d48a1e" }}
                >
                  {f.look?.avatar || f.name.slice(0, 2).toUpperCase()}
                </span>
              ))}
            </span>
            <span className="text-xs text-dusk">
              <L hi="aaj post kiya" en="posted today" />
            </span>
          </div>
        )}
        <div className="relative mt-auto flex flex-col gap-2 pt-1 lg:flex-row">
          <Link href={href} className="flex min-h-10 flex-1 items-center justify-center rounded-xl bg-saffron px-3 text-sm font-semibold text-ink lg:min-h-12 lg:rounded-2xl lg:px-4 lg:text-base">
            <L hi="Kholo →" en="Open →" hd="खोलो →" />
          </Link>
          <Link href={reels} className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-semibold hover:bg-white/20 lg:min-h-12 lg:rounded-2xl lg:px-4 lg:text-base">
            ▶ <L hi="Reels" en="Reels" />
          </Link>
        </div>
      </div>
    </Tilt>
  );
}
