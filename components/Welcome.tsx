"use client";

// 👋 Naye user ka tour: pehle bhasha, phir ek-ek tab pe roshni daal ke batata hai ki wo kya karta hai.
// Sirf ek baar dikhta hai, "Skip" se band. Dobara: openTour() (sidebar / Edit profile mein "App kaise chalaye?")
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { LANG_KEY, useLang, useT, type Lang } from "./lang";
import { writeLocal } from "./local";

export const TOUR_KEY = "ci:tour";
const EVENT = "ci:local";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
function seenTour() {
  try {
    return localStorage.getItem(TOUR_KEY) === "1";
  } catch {
    return true; // storage band hai toh har baar tour mat dikhao
  }
}

export function openTour() {
  try {
    localStorage.removeItem(TOUR_KEY);
  } catch {
    // koi baat nahi
  }
  window.dispatchEvent(new Event(EVENT));
}

// In pages pe menu nahi dikhta (chat padhna, reels, admin): tour agli baar menu wale page pe
const NO_TOUR = [/^\/admin/, /^\/chat\//, /^\/swipe/, /^\/baat\/[^/]+/];

export default function Welcome() {
  const pathname = usePathname();
  // Server pe "dekh liya" maano, taaki purane users ko ek pal ke liye bhi na dikhe
  const seen = useSyncExternalStore(subscribe, seenTour, () => true);
  if (seen || NO_TOUR.some((r) => r.test(pathname))) return null;
  return <Tour onDone={() => writeLocal(TOUR_KEY, "1")} />;
}

type Spot = { key: string; icon: string; hi: [string, string]; en: [string, string]; hd: [string, string] };

// Har tab ka chhota sa parichay (title, text). Order = tour ka order.
const SPOTS: Spot[] = [
  {
    key: "home",
    icon: "🏠",
    hi: ["Home", "Roz ka Asli Fact, Aaj ke 3 chats, Aaj ke din ke kisse aur naye chats, sab yahin."],
    en: ["Home", "Today's real fact, your Daily 3, On this day and the newest chats, all in one place."],
    hd: ["होम", "रोज़ का असली तथ्य, आज की 3 चैट, आज के दिन के किस्से और नई चैट, सब यहीं।"],
  },
  {
    key: "facts",
    icon: "📜",
    hi: ["Facts", "Itihaas, science, space ke saare chats. Category chuno ya series episode-dar-episode padho."],
    en: ["Facts", "Every history, science and space chat. Pick a category or read a series episode by episode."],
    hd: ["तथ्य", "इतिहास, विज्ञान, अंतरिक्ष की सारी चैट। श्रेणी चुनो या सीरीज़ एपिसोड-दर-एपिसोड पढ़ो।"],
  },
  {
    key: "community",
    icon: "👥",
    hi: ["Logon ke chats", "Doosre users ke banaye funny chats. Like karo, comment mein roast karo, remix banao, follow karo."],
    en: ["Community", "Funny chats made by other people. Like, roast in the comments, remix and follow."],
    hd: ["कम्युनिटी", "दूसरे लोगों की बनाई मज़ेदार चैट। लाइक करो, कमेंट में रोस्ट करो, रीमिक्स बनाओ, फ़ॉलो करो।"],
  },
  {
    key: "create",
    icon: "➕",
    hi: ["Chat banao", "Characters jodo aur messages likho. Ya ek line mein scene batao, ✨ jaadu se poora chat ban jayega."],
    en: ["Create a chat", "Add characters and type messages. Or describe a scene in one line and ✨ magic writes it."],
    hd: ["चैट बनाओ", "किरदार जोड़ो और मैसेज लिखो। या एक लाइन में सीन बताओ, ✨ जादू से पूरी चैट बन जाएगी।"],
  },
  {
    key: "reels",
    icon: "📱",
    hi: ["Reels", "Insta jaisa: upar swipe = agla chat, double tap = ❤️. Speed 1x, 2x ya ⏩ sab ek saath."],
    en: ["Reels", "Like Insta: swipe up for the next chat, double tap = ❤️. Speed 1x, 2x or ⏩ show all."],
    hd: ["रील्स", "Insta जैसा: ऊपर स्वाइप = अगली चैट, डबल टैप = ❤️। स्पीड 1x, 2x या ⏩ सब एक साथ।"],
  },
  {
    key: "talk",
    icon: "💬",
    hi: ["Itihaas se baat karo", "Newton, Einstein, Shah Jahan, Pluto se seedha message karo. Har jawab mein ek asli fact."],
    en: ["Talk to history", "Message Newton, Einstein, Shah Jahan or Pluto directly. A real fact in every reply."],
    hd: ["बात करो", "न्यूटन, आइंस्टीन, शाहजहाँ, प्लूटो से सीधे मैसेज करो। हर जवाब में एक असली तथ्य।"],
  },
  {
    key: "timeline",
    icon: "🕰️",
    hi: ["Timeline", "Saare chats saal ke hisaab se, BC se aaj tak. Scroll karo, waqt aage badhta jayega."],
    en: ["Timeline", "Every chat in order of time, from BC to today. Scroll and time moves forward."],
    hd: ["टाइमलाइन", "सारी चैट साल के हिसाब से, ईसा पूर्व से आज तक। स्क्रॉल करो, समय आगे बढ़ता जाएगा।"],
  },
  {
    key: "exam",
    icon: "🎓",
    hi: ["Exam mode", "Class 10 aur UPSC ke topics funny chats mein, har chat ke saath ek revision point."],
    en: ["Exam mode", "Class 10 and UPSC topics as funny chats, each with a one-line revision point."],
    hd: ["एग्ज़ाम मोड", "कक्षा 10 और UPSC के टॉपिक मज़ेदार चैट में, हर चैट के साथ एक रिवीज़न पॉइंट।"],
  },
  {
    key: "challenge",
    icon: "🎯",
    hi: ["Challenge", "Roz ek naya topic. Uspe chat banao, raat 12 baje tak sabse zyada ❤️ wala jeetta hai 👑."],
    en: ["Challenge", "A new topic every day. Make a chat on it; most ❤️ by midnight wins 👑."],
    hd: ["चैलेंज", "रोज़ एक नया टॉपिक। उस पर चैट बनाओ, रात 12 बजे तक सबसे ज़्यादा ❤️ वाली जीतती है 👑।"],
  },
  {
    key: "top",
    icon: "👑",
    hi: ["Top", "Is hafte ke sabse hit chats aur creators."],
    en: ["Top", "This week's biggest chats and creators."],
    hd: ["टॉप", "इस हफ़्ते की सबसे हिट चैट और क्रिएटर।"],
  },
  {
    key: "search",
    icon: "🔍",
    hi: ["Search", "Kisi bhi @naam ya chat ko dhoondho, bilkul Insta jaisa."],
    en: ["Search", "Find any @name or chat, just like Insta."],
    hd: ["खोजें", "किसी भी @नाम या चैट को ढूँढो, बिल्कुल Insta जैसा।"],
  },
  {
    key: "profile",
    icon: "👤",
    hi: ["Profile", "Apna @naam banao. Tumhare chats, followers, 🔥 streak, saved chats aur recovery code yahin."],
    en: ["Profile", "Pick your @name. Your chats, followers, 🔥 streak, saved chats and recovery code live here."],
    hd: ["प्रोफ़ाइल", "अपना @नाम बनाओ। तुम्हारी चैट, फ़ॉलोअर, 🔥 स्ट्रीक, सेव्ड चैट और रिकवरी कोड यहीं।"],
  },
  {
    key: "lang",
    icon: "🌐",
    hi: ["Bhasha", "English, Hinglish ya हिंदी: kabhi bhi yahan se badlo. Poori site badal jaati hai."],
    en: ["Language", "English, Hinglish or हिंदी: switch any time here. The whole site changes."],
    hd: ["भाषा", "English, Hinglish या हिंदी: कभी भी यहाँ से बदलो। पूरी साइट बदल जाती है।"],
  },
];

// Is screen pe dikhne wala element (phone pe neeche wala tab, laptop pe sidebar wala)
function targetOf(key: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${key}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden") return el;
  }
  return null;
}

type Box = { top: number; left: number; width: number; height: number };

function Tour({ onDone }: { onDone: () => void }) {
  const t = useT();
  const lang = useLang();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [i, setI] = useState(0); // 0 = swagat, 1..n = tabs, n+1 = khatam
  const [box, setBox] = useState<Box | null>(null);
  const [vw, setVw] = useState(0);
  const [vh, setVh] = useState(0);
  const primary = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);

  const total = spots.length + 2;
  const spot = i >= 1 && i <= spots.length ? spots[i - 1] : null;
  const last = i === total - 1;

  // Kaun se tabs is screen pe hain (phone/laptop alag)
  useEffect(() => {
    const scan = () => {
      setSpots(SPOTS.filter((s) => targetOf(s.key)));
      setVw(window.innerWidth);
      setVh(window.innerHeight);
    };
    const id = setTimeout(scan, 50);
    window.addEventListener("resize", scan);
    return () => {
      clearTimeout(id);
      window.removeEventListener("resize", scan);
    };
  }, []);

  // Roshni wala dabba: tab ki jagah naapo (scroll / resize pe bhi)
  useLayoutEffect(() => {
    if (!spot) return;
    const el = targetOf(spot.key);
    if (!el) return;
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox({ top: r.top, left: r.left, width: r.width, height: r.height });
      setVw(window.innerWidth);
      setVh(window.innerHeight);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [spot]);

  const next = useCallback(() => (last ? onDone() : setI((n) => n + 1)), [last, onDone]);
  const back = useCallback(() => setI((n) => Math.max(0, n - 1)), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onDone();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, onDone]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    primary.current?.focus({ preventScroll: true });
  }, [i]);

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (touch.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touch.current === null) return;
      const dx = e.changedTouches[0].clientX - touch.current;
      touch.current = null;
      if (dx < -50) next();
      else if (dx > 50) back();
    },
  };

  const skip = (
    <button type="button" onClick={onDone} className="min-h-9 rounded-full px-3 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white">
      {t("Skip karo", "Skip", "छोड़ो")}
    </button>
  );
  const nextLabel = last ? t("Chalo shuru karein 🚀", "Let's go 🚀", "चलो शुरू करें 🚀") : i === 0 ? t("Tour shuru karo →", "Start the tour →", "टूर शुरू करो →") : t("Aage →", "Next →", "आगे →");
  const footer = (
    <div className="flex items-center gap-2">
      <span className="flex-1 text-xs font-semibold text-dusk tabular-nums">
        {i + 1} / {total}
      </span>
      {i > 0 && (
        <button type="button" onClick={back} className="min-h-10 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-white/10">
          {t("Peeche", "Back", "पीछे")}
        </button>
      )}
      <button
        ref={primary}
        type="button"
        onClick={next}
        className="min-h-10 rounded-xl bg-gradient-to-b from-[#ffd36d] to-[#f2a52a] px-4 text-sm font-bold text-[#2a1606] shadow-[0_6px_18px_rgb(242_150_40/0.35)]"
      >
        {nextLabel}
      </button>
    </div>
  );

  // ---------- Swagat (bhasha) aur aakhri card: beech mein ----------
  if (!spot) {
    const welcome = i === 0;
    return (
      <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6">
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="tour-title"
          {...swipe}
          className="pop-in relative flex w-full flex-col gap-4 overflow-hidden rounded-t-[28px] bg-gradient-to-b from-[#2a1830] via-[#1d1420] to-night px-5 pt-4 pb-[max(env(safe-area-inset-bottom),18px)] ring-1 ring-gold/30 sm:max-w-[460px] sm:rounded-[28px] sm:pb-5"
        >
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_50%_0%,rgb(255_164_27/0.35),transparent_70%)]" />
          <header className="relative flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-gold">
              <Image src="/logo.svg" alt="" width={28} height={28} unoptimized className="rounded-lg" />
              Chat Itihaas
            </span>
            {skip}
          </header>
          <div className="relative flex flex-col items-center gap-3 text-center">
            <span aria-hidden className="bob text-5xl">
              {welcome ? "👋" : "🚀"}
            </span>
            <h2 id="tour-title" className="font-display text-[26px] leading-tight font-extrabold text-white">
              {welcome ? t("Chat Itihaas mein swagat hai!", "Welcome to Chat Itihaas!", "चैट इतिहास में स्वागत है!") : t("Bas itna hi! 🎉", "That's it! 🎉", "बस इतना ही! 🎉")}
            </h2>
            <p className="max-w-[380px] text-[15px] leading-relaxed text-[#e7d8c6]">
              {welcome
                ? t(
                    "Itihaas aur science ke asli kisse, WhatsApp group chat ki tarah. Pehle apni bhasha chuno, phir hum ek-ek tab dikhate hain 👇",
                    "Real stories from history and science, told as WhatsApp group chats. Pick your language, then we'll show you around, tab by tab 👇",
                    "इतिहास और विज्ञान के असली किस्से, WhatsApp ग्रुप चैट की तरह। पहले अपनी भाषा चुनो, फिर हम एक-एक टैब दिखाते हैं 👇",
                  )
                : t(
                    "Koi bhi chat kholo, wo apne aap chalegi. Jaldi ho toh tap karo, agla message aa jayega. Aakhir mein ✅ Asli Fact. Ye tour dobara dekhna ho toh Profile > Edit profile mein milega.",
                    "Open any chat and it plays by itself. In a hurry? Tap for the next message. Each one ends with a ✅ real fact. To see this tour again, go to Profile > Edit profile.",
                    "कोई भी चैट खोलो, वो अपने आप चलेगी। जल्दी हो तो टैप करो, अगला मैसेज आ जाएगा। आख़िर में ✅ असली तथ्य। ये टूर दोबारा देखना हो तो प्रोफ़ाइल > प्रोफ़ाइल बदलो में मिलेगा।",
                  )}
            </p>
            {welcome && <LangPick lang={lang} />}
          </div>
          <div className="relative border-t border-white/10 pt-3">{footer}</div>
        </section>
      </div>
    );
  }

  // ---------- Ek tab pe roshni ----------
  const [title, text] = spot[lang];
  const pad = 6;
  const hole = box && { top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2 };
  const cardW = Math.min(340, vw - 24);
  let card: React.CSSProperties = { width: cardW, left: 12, bottom: 12 };
  let arrow: React.CSSProperties | null = null;
  let side: "up" | "down" | "left" = "up";
  if (hole && vw && vh) {
    const cx = hole.left + hole.width / 2;
    const clampX = (x: number) => Math.min(Math.max(x, 12), vw - cardW - 12);
    if (hole.top > vh * 0.55) {
      // Tab neeche hai (phone ka tab bar): card upar
      const left = clampX(cx - cardW / 2);
      card = { width: cardW, left, bottom: vh - hole.top + 14 };
      arrow = { left: Math.min(Math.max(cx - left - 8, 18), cardW - 34), bottom: -8 };
      side = "down";
    } else if (hole.left + hole.width + 16 + cardW < vw) {
      // Laptop sidebar: card daayein
      const top = Math.min(Math.max(hole.top + hole.height / 2 - 90, 12), vh - 260);
      card = { width: cardW, left: hole.left + hole.width + 16, top };
      arrow = { left: -8, top: Math.min(Math.max(hole.top + hole.height / 2 - top - 8, 18), 200) };
      side = "left";
    } else {
      // Upar wala button (phone): card neeche
      const left = clampX(cx - cardW / 2);
      card = { width: cardW, left, top: hole.top + hole.height + 14 };
      arrow = { left: Math.min(Math.max(cx - left - 8, 18), cardW - 34), top: -8 };
      side = "up";
    }
  }

  return (
    <div className="fixed inset-0 z-[60]" {...swipe}>
      {/* Baaki page andhera, sirf tab pe roshni. Peeche click nahi jaata. */}
      <div className="absolute inset-0" aria-hidden onClick={(e) => e.stopPropagation()} />
      {hole && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-2xl ring-2 ring-gold transition-all duration-300 ease-out"
          style={{ ...hole, boxShadow: "0 0 0 9999px rgb(8 5 12 / 0.78), 0 0 24px 4px rgb(255 179 71 / 0.55)" }}
        />
      )}
      <section
        key={spot.key}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        className="pop-in absolute flex flex-col gap-2 rounded-2xl bg-gradient-to-b from-[#2a1830] to-[#1d1420] p-4 shadow-2xl ring-1 ring-gold/40"
        style={card}
      >
        {arrow && (
          <span
            aria-hidden
            className={`absolute h-4 w-4 rotate-45 bg-[#22162a] ${side === "down" ? "border-r border-b" : side === "up" ? "border-t border-l" : "border-b border-l"} border-gold/40`}
            style={arrow}
          />
        )}
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-2xl">
            {spot.icon}
          </span>
          <h2 id="tour-title" className="flex-1 font-display text-xl leading-tight font-extrabold text-white">
            {title}
          </h2>
          {skip}
        </div>
        <p id="tour-text" className="text-[14.5px] leading-relaxed text-[#e7d8c6]">
          {text}
        </p>
        <div className="mt-1">{footer}</div>
      </section>
    </div>
  );
}

// Swagat wale card mein bhasha chuno
function LangPick({ lang }: { lang: Lang }) {
  const opts: [Lang, string, string][] = [
    ["en", "English", "Hello! 👋"],
    ["hi", "Hinglish", "Kaise ho? 👋"],
    ["hd", "हिंदी", "नमस्ते! 👋"],
  ];
  return (
    <div role="radiogroup" aria-label="Language" className="grid w-full grid-cols-3 gap-2">
      {opts.map(([v, label, hello]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={lang === v}
          onClick={() => writeLocal(LANG_KEY, v)}
          className={`flex flex-col items-center gap-0.5 rounded-2xl px-2 py-3 ring-1 transition ${lang === v ? "bg-gold/20 ring-gold" : "bg-white/5 ring-white/10 hover:bg-white/10"}`}
        >
          <span className="font-semibold">{label}</span>
          <span className="text-xs text-dusk">{hello}</span>
        </button>
      ))}
    </div>
  );
}

