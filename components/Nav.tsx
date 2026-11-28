"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActivityDot } from "./activityDot";
import { L, LangSelect, LangToggle, pick, useLang } from "./lang";
import Logo from "./Logo";
import { openTour } from "./Welcome";
import { useStreak } from "./streak";

// Phone ke neeche wale tabs: do hisse (📜 Facts, 👥 Logon ke) + Banao + Profile
const tabs = [
  { href: "/", label: "Home", hd: "होम", en: "Home", icon: HomeIcon },
  { href: "/facts", label: "Facts", hd: "तथ्य", en: "Facts", icon: BookIcon },
  { href: "/banao", label: "Chat Banao", hd: "चैट बनाओ", en: "Create chat", icon: PlusIcon },
  { href: "/log", label: "Logon ke", hd: "कम्युनिटी", en: "Community", icon: PeopleIcon },
  { href: "/profile", label: "Profile", hd: "प्रोफ़ाइल", en: "Profile", icon: UserIcon },
];
// Laptop sidebar ("Logon ke" sirf phone ki patti aur home ke card se)
const sideTabs = [
  tabs[0],
  { href: "/search", label: "Search", hd: "खोजें", en: "Search", icon: SearchIcon },
  tabs[1],
  { href: "/exam", label: "Exam mode", hd: "एग्ज़ाम मोड", en: "Exam mode", icon: ExamIcon },
  { href: "/swipe", label: "Reels", hd: "रील्स", en: "Reels", icon: SwipeIcon },
  { href: "/baat", label: "Baat karo", hd: "बात करो", en: "Talk to history", icon: TalkIcon },
  { href: "/timeline", label: "Timeline", hd: "टाइमलाइन", en: "Timeline", icon: ClockIcon },
  tabs[2],
  { href: "/challenge", label: "Challenge", hd: "चैलेंज", en: "Challenge", icon: TargetIcon },
  { href: "/top", label: "Top", hd: "टॉप", en: "Top", icon: CrownIcon },
  tabs[4],
];

// 👋 Tour har tab pe jaake samjhata hai (components/Welcome.tsx)
const TOUR_KEYS: Record<string, string> = {
  "/": "home",
  "/search": "search",
  "/facts": "facts",
  "/exam": "exam",
  "/swipe": "reels",
  "/baat": "talk",
  "/timeline": "timeline",
  "/banao": "create",
  "/challenge": "challenge",
  "/top": "top",
  "/log": "community",
  "/profile": "profile",
};

function active(pathname: string) {
  return {
    pathname,
    isActive: (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href)),
  };
}

// URL padhne wale hissa: layout mein <Suspense> ke andar (Next.js 16 ka rule).
// Fallback mein wahi menu bina "active" tab ke dikhta hai, toh kuch hilta nahi.
export function Sidebar() {
  return <SidebarView pathname={usePathname()} />;
}
export function BottomNav() {
  return <BottomNavView pathname={usePathname()} />;
}

// Laptop pe: left sidebar (logo, menu, quote, mehlon ki silhouette)
export function SidebarView({ pathname }: { pathname: string }) {
  const { isActive } = active(pathname);
  return (
    <aside className="no-scrollbar sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-x-hidden overflow-y-auto border-r border-gold/25 bg-gradient-to-b from-[#191120] to-night px-5 py-7 lg:flex">
      <Link href="/" className="flex items-center gap-3">
        <Logo size={52} className="rounded-[14px] shadow-[0_6px_18px_rgb(242_150_40/0.35)]" />
        <span>
          <span className="block font-display text-[26px] leading-none font-extrabold text-gold">Chat Itihaas</span>
          <span className="text-xs text-dusk">
            <L hi="Itihaas, par group chat mein" en="History, as a group chat" hd="इतिहास, ग्रुप चैट में" />
          </span>
        </span>
      </Link>

      <div className="-mt-3 flex items-center gap-2">
        <span data-tour="lang" className="rounded-full">
          <LangToggle />
        </span>
        <StreakPill />
      </div>

      <nav aria-label="Main" className="relative z-10 flex flex-col gap-1">
        {sideTabs.map(({ href, label, en, hd, icon: Icon }) => {
          const on = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              data-tour={TOUR_KEYS[href]}
              aria-current={on ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-2xl border px-4 font-medium transition ${
                on
                  ? "border-gold/60 bg-gradient-to-r from-gold/25 to-gold/5 text-white shadow-[inset_0_0_18px_rgb(242_181_68/0.12)]"
                  : "border-transparent text-[#d8c9b7] hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className={`relative ${on ? "text-gold" : ""}`}>
                <Icon />
                {href === "/profile" && <Dot />}
              </span>
              <L hi={label} en={en} hd={hd} />
            </Link>
          );
        })}
      </nav>

      <button type="button" onClick={openTour} className="relative z-10 -mt-3 self-start rounded-lg px-4 py-1 text-sm text-dusk hover:bg-white/5 hover:text-white">
        ❓ <L hi="App kaise chalaye?" en="How to use the app?" hd="ऐप कैसे चलाएँ?" />
      </button>

      {/* Quote card, sunehri diamond corners ke saath */}
      <figure className="relative mt-auto mb-36 [@media(max-height:980px)]:hidden rounded-md border border-gold/30 bg-gold/[0.04] px-4 pt-6 pb-7">
        <span aria-hidden className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-2 border-gold bg-night" />
        <span aria-hidden className="absolute -bottom-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-2 border-gold bg-night" />
        <blockquote className="font-serif text-[19px] leading-snug text-[#f3e3cc]">
          <L
            hi={
              <>
                “Itihaas sirf subject nahi, <span className="text-gold">ek group chat hai</span> jisme sab left ho chuke hain.”
              </>
            }
            en={
              <>
                “History isn&apos;t just a subject, <span className="text-gold">it&apos;s a group chat</span> where everyone has left.”
              </>
            }
            hd={
              <>
                “इतिहास सिर्फ़ विषय नहीं, <span className="text-gold">एक ग्रुप चैट है</span> जिसमें सब लेफ़्ट हो चुके हैं।”
              </>
            }
          />
        </blockquote>
        <svg aria-hidden className="absolute right-2 -bottom-3" width="44" height="44" viewBox="0 0 48 48">
          <path d="M40 4C24 8 14 20 10 40l3 1c2-6 5-11 9-15 6 0 12-4 15-11-4 2-7 2-10 2 5-3 10-7 13-13z" fill="#f2b544" />
          <path d="M8 44l6-10" stroke="#d48a1e" strokeWidth="2" />
        </svg>
      </figure>

      {/* Neeche mehlon ki silhouette */}
      <svg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full" viewBox="0 0 248 150" preserveAspectRatio="none">
        <defs>
          <linearGradient id="side-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff8a3d" stopOpacity="0" />
            <stop offset=".6" stopColor="#c2412d" stopOpacity=".45" />
            <stop offset="1" stopColor="#5a1d22" stopOpacity=".7" />
          </linearGradient>
        </defs>
        <rect width="248" height="150" fill="url(#side-sky)" />
        <path
          fill="#2a141a"
          d="M0 150V112h18v-10h6v10h14V96c0-10 16-10 16 0v16h10V84l6-10 6 10v28h12V100h22V88c0-14 26-14 26 0v12h10v-8l5-8 5 8v8h14V104c0-8 14-8 14 0v8h10V98l6-8 6 8v14h14v38z"
        />
      </svg>
    </aside>
  );
}

// Phone pe: neeche wala tab bar
export function BottomNavView({ pathname }: { pathname: string }) {
  const { isActive } = active(pathname);
  const lang = useLang();
  if (pathname.startsWith("/chat/") || /^\/baat\/[^/]+/.test(pathname)) return null;

  return (
    <>
      {/* Phone: upar right mein bhasha badlo (Reels mein jagah nahi, wahan nahi) */}
      {!pathname.startsWith("/swipe") && (
        <div className="fixed top-[max(env(safe-area-inset-top),10px)] right-3 z-30 flex items-center gap-2 lg:hidden">
          {/* ❓ Tour dobara (phone pe yahi jagah) */}
          <button
            type="button"
            onClick={openTour}
            aria-label={pick(lang, "App kaise chalaye?", "How to use the app?", "ऐप कैसे चलाएँ?")}
            title={pick(lang, "App kaise chalaye?", "How to use the app?", "ऐप कैसे चलाएँ?")}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-night/80 text-[15px] font-bold text-gold ring-1 ring-white/15 backdrop-blur"
          >
            ?
          </button>
          {!pathname.startsWith("/search") && (
            <Link href="/search" aria-label="Search" data-tour="search" className="flex h-9 w-9 items-center justify-center rounded-full bg-night/80 ring-1 ring-white/15 backdrop-blur">
              <SearchIcon />
            </Link>
          )}
          <StreakPill />
          <span data-tour="lang" className="rounded-full">
            <LangSelect />
          </span>
        </div>
      )}
      <div className="h-20 lg:hidden" aria-hidden />
      <nav
        aria-label="Main"
        className="fixed bottom-0 left-0 z-20 grid w-full grid-cols-5 border-t border-gold/20 bg-night/85 px-1 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur-xl lg:hidden"
      >
        {tabs.map(({ href, label, en, hd, icon: Icon }) => {
          const on = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              data-tour={TOUR_KEYS[href]}
              aria-current={on ? "page" : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] ${on ? "font-semibold text-gold" : "text-dusk"}`}
            >
              {href === "/banao" ? (
                <span className="flex h-8 w-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#ffd36d] to-[#f2a52a] text-[#2a1606]">
                  <Icon />
                </span>
              ) : (
                <span className="relative">
                  <Icon />
                  {href === "/profile" && <Dot />}
                </span>
              )}
              {href === "/banao" ? <L hi="Banao" en="Create" hd="बनाओ" /> : <L hi={label} en={en} hd={hd} />}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}
function SwipeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M10 9l2-2 2 2M10 15l2 2 2-2" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function TargetIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}
function CrownIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 19V5M9 7h6M9 11h4" />
    </svg>
  );
}
function PeopleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.5a5 5 0 0 1 5.5 5" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

// 🔔 Naya like/follow/comment aaya toh Profile pe laal dot
function Dot() {
  return useActivityDot() ? <span aria-label="New activity" className="absolute -top-0.5 -right-1 h-2.5 w-2.5 rounded-full bg-[#ff3b5c] ring-2 ring-night" /> : null;
}

// 🔥 Lagatar kitne din padha
function StreakPill() {
  const { count, readToday } = useStreak();
  if (!count) return null;
  return (
    <span
      title={readToday ? `${count} day streak` : "Read a chat today to keep your streak!"}
      className={`flex h-9 items-center gap-1 rounded-full bg-night/80 px-2.5 text-sm font-bold ring-1 backdrop-blur ${readToday ? "text-[#ffb347] ring-[#ff8a00]/50" : "text-white/50 ring-white/15"}`}
    >
      🔥 {count}
    </span>
  );
}
function TalkIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
      <path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2l-3-2" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
function ExamIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2 9 2 12 0v-5" />
    </svg>
  );
}
