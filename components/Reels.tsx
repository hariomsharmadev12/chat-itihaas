"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { reportChat, toggleFollow, toggleLike } from "@/app/actions";
import { LEVELS, type Chat } from "@/lib/chats";
import ChatLine, { Avatar, FactCard, TypingBubble } from "./ChatLine";
import Comments from "./Comments";
import { useFollowSync } from "./follow";
import { useChatInLang } from "./useChatLang";
import { eraText } from "@/lib/i18n";
import { L, pick, useMsg } from "./lang";
import VideoButton from "./VideoButton";
import WhichCharacter from "./WhichCharacter";
import { FOLLOWING_KEY, LIKED_KEY, ME_KEY, SAVED_KEY, SPEED_KEY, useLocal, useLocalSet } from "./local";
import { markSeen } from "./Seen";

// Reels jaisa feed: ek screen = ek chat. Chat khud chalta hai (typing… phir message).
// Tap = agla message, dabake rakho = pause, double tap = ❤️, upar swipe = agla chat.
export default function Reels({ chats, start, back }: { chats: Chat[]; start?: string; back?: { href: string; label: string } }) {
  useFollowSync();
  const feedRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [speedRaw, setSpeed] = useLocal(SPEED_KEY, "1");
  // "all" = har chat ke saare messages turant (bina typing ke)
  const instant = speedRaw === "all";
  const speed = instant ? 1 : Number(speedRaw) || 1;

  // Kaunsa chat screen pe hai (60% dikh raha ho toh)
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.reel));
      },
      { root: feed, threshold: 0.6 },
    );
    feed.querySelectorAll("[data-reel]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chats.length]);

  // Profile ke grid se aaye: seedha us chat pe kholo
  useEffect(() => {
    if (!start) return;
    const i = chats.findIndex((c) => c.slug === start);
    if (i > 0) feedRef.current?.querySelector(`[data-reel="${i}"]`)?.scrollIntoView({ behavior: "instant" });
  }, [start, chats]);

  const go = useCallback((i: number) => {
    feedRef.current?.querySelector(`[data-reel="${i}"]`)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Laptop: ↑ ↓ se chat badlo
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        go(Math.min(active + 1, chats.length - 1));
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        go(Math.max(active - 1, 0));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, chats.length, go]);

  // 1x -> 1.5x -> 2x -> Sab (turant) -> 1x
  const cycleSpeed = () => setSpeed(instant ? "1" : speed === 1 ? "1.5" : speed === 1.5 ? "2" : "all");

  return (
    <main ref={feedRef} className="no-scrollbar relative h-[calc(100dvh-80px)] snap-y snap-mandatory overflow-y-auto overscroll-y-contain lg:h-dvh">
      {chats.map((chat, i) => (
        <Reel
          key={chat.slug}
          index={i}
          total={chats.length}
          chat={chat}
          next={chats[i + 1]}
          active={i === active}
          near={Math.abs(i - active) <= 2}
          speed={speed}
          instant={instant}
          onSpeed={cycleSpeed}
          onNext={() => go(i + 1)}
          back={back}
        />
      ))}
    </main>
  );
}

type Burst = { id: number; x: number; y: number };

function Reel({
  index,
  total,
  chat: raw,
  next,
  active,
  near,
  speed,
  instant,
  onSpeed,
  onNext,
  back,
}: {
  index: number;
  total: number;
  chat: Chat;
  next?: Chat;
  active: boolean;
  near: boolean;
  speed: number;
  instant: boolean;
  onSpeed: () => void;
  onNext: () => void;
  back?: { href: string; label: string };
}) {
  // English chuni ho toh chat English mein (screen pe aaye tab AI se translate)
  const { chat, translating, lang } = useChatInLang(raw, active);
  const t = useCallback((hi: string, en: string, hd?: string) => pick(lang, hi, en, hd), [lang]);
  const tm = useMsg();
  const count = chat.lines.length;
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [toast, setToast] = useState("");
  const [sheet, setSheet] = useState<"share" | "more" | "comments" | null>(null);
  const [commentCount, setCommentCount] = useState(chat.comments ?? 0);
  const router = useRouter();
  const liked = useLocalSet(LIKED_KEY);
  const follows = useLocalSet(FOLLOWING_KEY);
  const [me] = useLocal(ME_KEY);
  const saved = useLocalSet(SAVED_KEY);
  const [likes, setLikes] = useState(chat.likes ?? 0);
  const stageRef = useRef<HTMLDivElement>(null);
  const noScroll = useRef(false); // "Sab ek saath" ke baad neeche mat koodo
  const done = shown >= count;
  const stopped = !active || paused || held || sheet !== null;

  // ---------- Auto-play ----------
  useEffect(() => {
    if (stopped || done) return;
    const t: ReturnType<typeof setTimeout>[] = [];
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Poora chat ek saath; upar se padhna shuru karo
      noScroll.current = true;
      t.push(setTimeout(() => setShown(count), 0));
    } else {
      const line = chat.lines[shown];
      if (line.kind === "msg") {
        const typeTime = Math.min(1800, 500 + line.text.length * 25) / speed;
        t.push(setTimeout(() => setTyping(line.from), 400 / speed));
        t.push(
          setTimeout(() => {
            setTyping(null);
            setShown((s) => s + 1);
          }, 400 / speed + typeTime),
        );
      } else {
        t.push(setTimeout(() => setShown((s) => s + 1), (line.kind === "typing" ? 1200 : 800) / speed));
      }
    }
    return () => t.forEach(clearTimeout);
  }, [stopped, done, shown, speed, instant, count, chat.lines]);

  // Naya message aaye toh chat neeche scroll (sirf chat ka box, poora feed nahi)
  useEffect(() => {
    const el = stageRef.current;
    if (noScroll.current) {
      noScroll.current = false;
      return;
    }
    if (el && shown > 0) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  useEffect(() => {
    if (done && active) markSeen(chat.slug);
  }, [done, active, chat.slug]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }, []);

  // ⏩ Is chat ke saare messages abhi dikhao (jahan padh rahe the wahin se aage padho)
  const showAll = useCallback(() => {
    noScroll.current = true;
    setTyping(null);
    setShown(count);
  }, [count]);

  const skipOne = useCallback(() => {
    setTyping(null);
    setShown((s) => Math.min(s + 1, count));
  }, [count]);

  // ---------- Like ----------
  const like = useCallback(
    async (force?: boolean) => {
      const was = liked.has(chat.slug);
      const want = force ?? !was;
      if (want === was) return;
      liked.toggle(chat.slug, want);
      setLikes((n) => Math.max(0, n + (want ? 1 : -1)));
      const res = await toggleLike(chat.slug);
      if (res.error || res.liked === undefined) {
        liked.toggle(chat.slug, was);
        setLikes((n) => Math.max(0, n + (want ? -1 : 1)));
        flash(res.error ? tm(res.error) : t("Like nahi hua", "Couldn't like", "लाइक नहीं हुआ"));
        return;
      }
      liked.toggle(chat.slug, res.liked);
      setLikes(res.likes ?? 0);
    },
    [liked, chat.slug, flash, t, tm],
  );

  // Laptop: Space = pause, L = like, → = agla message
  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement).closest("input,textarea,button,a")) return;
      if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "l") like();
      else if (e.key === "ArrowRight") skipOne();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, like, skipOne]);

  // ---------- Tap / hold / double tap ----------
  const press = useRef<{ x: number; y: number; hold: ReturnType<typeof setTimeout>; held: boolean } | null>(null);
  const lastTap = useRef(0);
  const single = useRef<ReturnType<typeof setTimeout>>(undefined);

  function cancelPress() {
    const p = press.current;
    if (!p) return;
    clearTimeout(p.hold);
    if (p.held) setHeld(false);
    press.current = null;
  }

  function onDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("a,button")) return;
    const p = { x: e.clientX, y: e.clientY, held: false, hold: setTimeout(() => {}, 0) };
    p.hold = setTimeout(() => {
      p.held = true;
      setHeld(true);
    }, 350);
    press.current = p;
  }
  function onMove(e: React.PointerEvent) {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelPress();
  }
  function onUp(e: React.PointerEvent) {
    const p = press.current;
    if (!p) return;
    clearTimeout(p.hold);
    press.current = null;
    if (p.held) {
      setHeld(false);
      return;
    }
    const now = Date.now();
    if (now - lastTap.current < 280) {
      clearTimeout(single.current);
      lastTap.current = 0;
      const box = e.currentTarget.getBoundingClientRect();
      const id = now;
      setBursts((b) => [...b, { id, x: e.clientX - box.left, y: e.clientY - box.top }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 900);
      like(true); // double tap kabhi unlike nahi karta (Insta jaisa)
    } else {
      lastTap.current = now;
      single.current = setTimeout(() => (paused ? setPaused(false) : skipOne()), 280);
    }
  }

  // ---------- Share ----------
  const path = `/chat/${chat.slug}`;
  async function shareLink() {
    const url = new URL(path, location.origin).toString();
    try {
      if (navigator.share) await navigator.share({ title: chat.group, text: chat.hook, url });
      else {
        await navigator.clipboard.writeText(`${chat.hook}\n${url}`);
        flash(t("Link copy ho gaya ✅", "Link copied ✅"));
      }
    } catch {
      // share band kar diya
    }
    setSheet(null);
  }
  function whatsapp() {
    const url = new URL(path, location.origin).toString();
    window.open(`https://wa.me/?text=${encodeURIComponent(`${chat.hook} 😂\n${url}`)}`, "_blank", "noopener");
    setSheet(null);
  }
  async function story() {
    setSheet(null);
    flash(t("Story image ban rahi hai…", "Making story image…"));
    try {
      const res = await fetch(`${path}/story`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const file = new File([blob], `${chat.slug}-story.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: chat.group });
        setToast("");
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        flash(t("Image download ho gayi 📸 Insta story pe daalo!", "Image downloaded 📸 Post it on your story!"));
      }
    } catch {
      flash(t("Image nahi bani, dobara try karo", "Couldn't make the image, try again"));
    }
  }
  async function follow() {
    if (!chat.author) return;
    const want = !follows.has(chat.author);
    follows.toggle(chat.author, want);
    const r = await toggleFollow(chat.author);
    if (r.following === undefined) {
      follows.toggle(chat.author, !want);
      if (r.needName) router.push("/profile");
      else flash(r.error ? tm(r.error) : t("Follow nahi hua", "Couldn't follow", "फ़ॉलो नहीं हुआ"));
      return;
    }
    follows.toggle(chat.author, r.following);
    if (r.following) flash(t(`@${chat.author} ko follow kiya 🎉`, `Following @${chat.author} 🎉`, `@${chat.author} को फ़ॉलो किया 🎉`));
  }

  async function report() {
    setSheet(null);
    const r = await reportChat(chat.slug);
    flash(r.ok ? t("Report ho gaya. Shukriya 🙏", "Reported. Thank you 🙏") : t("Report nahi hua", "Couldn't report"));
  }

  const isLiked = liked.has(chat.slug);
  const isSaved = saved.has(chat.slug);

  const rail = (onDark: boolean) => (
    <div className={`flex flex-col items-center gap-2.5 lg:gap-3.5 ${onDark ? "text-white" : "text-ink"}`}>
      <RailButton label={fmt(likes)} onClick={() => like()} pressed={isLiked} title={t("Like", "Like", "लाइक")}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill={isLiked ? "#ff4d5e" : "none"} stroke={isLiked ? "#ff4d5e" : "currentColor"} strokeWidth="2">
          <path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 5.6 5 5 0 0 1 21.2 11C19 15.6 12 20 12 20z" />
        </svg>
      </RailButton>
      <RailButton label={fmt(commentCount)} onClick={() => setSheet(sheet === "comments" ? null : "comments")} title={t("Comments", "Comments", "कमेंट")}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z" />
        </svg>
      </RailButton>
      <RailLink label={t("Remix", "Remix", "रीमिक्स")} href={`/banao?remix=${chat.slug}`} title={t("Is chat ka remix banao", "Remix this chat")}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4" />
        </svg>
      </RailLink>
      <RailButton label={isSaved ? t("Saved", "Saved", "सेव्ड") : t("Save", "Save", "सेव")} pressed={isSaved} onClick={() => flash(saved.toggle(chat.slug) ? t("Save ho gaya 🔖", "Saved 🔖") : t("Save se hataya", "Removed from saved"))} title={t("Save", "Save", "सेव")}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill={isSaved ? "#f2b544" : "none"} stroke={isSaved ? "#f2b544" : "currentColor"} strokeWidth="2" strokeLinejoin="round">
          <path d="M6 3h12v18l-6-4-6 4z" />
        </svg>
      </RailButton>
      <RailButton label={t("Share", "Share", "शेयर")} onClick={() => setSheet(sheet === "share" ? null : "share")} title={t("Share", "Share", "शेयर")}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 3L11 14M22 3l-7 19-4-8-8-4z" />
        </svg>
      </RailButton>
      <RailButton label="" onClick={() => setSheet(sheet === "more" ? null : "more")} title={t("Aur", "More")}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </RailButton>
    </div>
  );

  return (
    <section data-reel={index} aria-label={chat.group} className="flex h-full snap-start snap-always justify-center gap-5 p-2 lg:py-5">
      <div className="relative flex h-full w-full max-w-[500px] flex-col overflow-hidden rounded-3xl bg-ink shadow-2xl ring-1 ring-white/10">
        {/* Upar: progress bar + group */}
        <div className="px-4 pt-3 pb-2.5 text-white">
          <div className="h-1 overflow-hidden rounded-full bg-white/15" aria-hidden>
            <div className="h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${(Math.min(shown, count) / count) * 100}%` }} />
          </div>
          <div className="mt-2.5 flex items-center gap-3">
            {back && (
              <Link href={back.href} aria-label={t(`Wapas ${back.label} pe`, `Back to ${back.label}`, `वापस ${back.label} पर`)} className="-ml-1.5 flex h-10 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </Link>
            )}
            <Avatar label={chat.members[0].short} color={chat.cover} size={38} />
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-[17px] leading-tight font-bold">{chat.group}</h2>
              <p className="truncate text-xs text-dusk">
                {eraText(chat.era, lang)} · {chat.members.length} <L hi="members" en="members" /> · {index + 1}/{total}
              </p>
            </div>
            <button
              type="button"
              onClick={onSpeed}
              aria-label={t("Chat ki speed (1x, 1.5x, 2x, sab ek saath)", "Chat speed (1x, 1.5x, 2x, show all)")}
              title={t("Speed: 1x, 1.5x, 2x, ⏩ sab ek saath", "Speed: 1x, 1.5x, 2x, ⏩ show all", "स्पीड: 1x, 1.5x, 2x, ⏩ सब एक साथ")}
              className="flex h-10 min-w-12 items-center justify-center rounded-full bg-white/10 px-3 font-display text-sm font-extrabold hover:bg-white/20"
            >
              {instant ? "⏩ Sab" : `${speed}x`}
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t("Chalao", "Play") : t("Roko", "Pause")}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              {paused ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
              )}
            </button>
          </div>
        </div>

        {/* Beech: chat (tap / hold / double tap) */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={stageRef}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={cancelPress}
            onContextMenu={(e) => e.preventDefault()}
            className="doodle-chat flex h-full touch-pan-y flex-col gap-2 overflow-y-auto bg-chatbg px-3.5 pt-3 pr-16 pb-6 text-ink select-none [scrollbar-width:none] lg:pr-3.5"
          >
            {near ? (
              <>
                <div className="self-center rounded-full bg-line px-3 py-1 text-xs text-[#3a4664]">
                  {t(`${chat.members[0].name} ne group banaya`, `${chat.members[0].name} created the group`, `${chat.members[0].name} ने ग्रुप बनाया`)} · {chat.era}
                </div>
                {translating && <div className="self-center rounded-full bg-ink px-3 py-1 text-xs text-white">🌐 {t("Translate ho raha hai…", "Translating to English…", "हिंदी में बदल रहे हैं…")}</div>}
                {chat.lines.slice(0, shown).map((line, i) => (
                  <ChatLine key={i} chat={chat} line={line} animate />
                ))}
                {typing && <TypingBubble chat={chat} from={typing} />}
                {!done && (
                  <div className="sticky bottom-0 mt-auto flex justify-center pt-3">
                    <button
                      type="button"
                      onClick={showAll}
                      className="min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/15 active:scale-[0.97]"
                    >
                      {t("Sab ek saath dikhao ⏩", "Show all at once ⏩")}
                    </button>
                  </div>
                )}
                {done && (
                  <div className="mt-2 flex flex-col gap-3">
                    <FactCard chat={chat} />
                    <WhichCharacter chat={chat} />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShown(0)}
                        className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 font-semibold active:scale-[0.97]"
                      >
                        ↺ {t("Dobara", "Replay")}
                      </button>
                      {next && (
                        <button
                          type="button"
                          onClick={onNext}
                          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-saffron px-4 font-semibold active:scale-[0.98]"
                        >
                          {t("Agla chat", "Next chat")} <span aria-hidden>↓</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="m-auto font-display text-xl font-bold text-muted">{chat.hook}</p>
            )}
          </div>

          {/* Double tap ke dil */}
          {bursts.map((b) => (
            <span key={b.id} aria-hidden className="heart-burst pointer-events-none absolute text-7xl" style={{ left: b.x, top: b.y }}>
              ❤️
            </span>
          ))}

          {(paused || held) && (
            <span aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 flex h-16 w-16 -translate-1/2 items-center justify-center rounded-full bg-ink/60 text-white backdrop-blur">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
            </span>
          )}

          {/* Phone pe buttons chat ke upar, right side */}
          <div className="absolute right-2 bottom-4 lg:hidden">{rail(false)}</div>

          {(sheet === "share" || sheet === "more") && (
            <div className="absolute inset-x-3 bottom-3 z-10 flex flex-col gap-1 rounded-2xl bg-ink p-2 text-white shadow-2xl ring-1 ring-white/15 lg:right-auto lg:left-3 lg:w-72">
              {sheet === "share" ? (
                <>
                  <VideoButton chat={chat} className="rounded-xl px-3 py-3 text-left font-medium hover:bg-white/10" />
                  <SheetItem onClick={story}>📸 <L hi="Story image (Insta / Status)" en="Story image (Insta / Status)" /></SheetItem>
                  <SheetItem onClick={whatsapp}>💬 {t("WhatsApp pe bhejo", "Send on WhatsApp")}</SheetItem>
                  <SheetItem onClick={shareLink}>🔗 {t("Link share / copy", "Share / copy link")}</SheetItem>
                </>
              ) : (
                <>
                  <Link href={path} className="rounded-xl px-3 py-3 text-left font-medium hover:bg-white/10">
                    📄 {t("Chat ka page kholo", "Open chat page")}
                  </Link>
                  {chat.author && <SheetItem onClick={report}>🚩 {t("Report karo", "Report")}</SheetItem>}
                </>
              )}
              <SheetItem onClick={() => setSheet(null)}>✕ {t("Band karo", "Close")}</SheetItem>
            </div>
          )}

          {toast && (
            <p role="status" className="pop-in absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm whitespace-nowrap text-white shadow-lg">
              {toast}
            </p>
          )}
        </div>

        {/* 💬 Comments: neeche se upar aane wali sheet (Insta jaisi) */}
        {sheet === "comments" && (
          <div className="absolute inset-0 z-20 flex flex-col justify-end bg-black/40" onClick={() => setSheet(null)}>
            <div
              role="dialog"
              aria-label={t("Comments", "Comments", "कमेंट")}
              onClick={(e) => e.stopPropagation()}
              className="pop-in flex h-[72%] flex-col overflow-hidden rounded-t-3xl bg-ink text-white ring-1 ring-white/10"
            >
              <div className="flex items-center border-b border-white/10 px-4 py-2.5">
                <span className="mx-auto h-1 w-10 rounded-full bg-white/25" aria-hidden />
              </div>
              <div className="flex items-center px-4 pb-1">
                <h3 className="flex-1 text-center font-semibold"><L hi="Comments" en="Comments" /> ({commentCount})</h3>
                <button type="button" onClick={() => setSheet(null)} aria-label={t("Band karo", "Close")} className="-mr-2 flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10">
                  ✕
                </button>
              </div>
              <Comments slug={chat.slug} onCount={setCommentCount} />
            </div>
          </div>
        )}

        {/* Neeche: caption (reels jaisa) */}
        <div className="flex flex-col gap-1.5 px-4 pt-3 pb-4 text-white">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            {chat.author ? (
              <>
                <Link href={`/u/${chat.author}`} className="flex items-center gap-2 font-semibold text-white hover:underline">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ring-2 ring-white/20"
                    style={{ background: chat.authorLook?.color || "#d48a1e" }}
                  >
                    {chat.authorLook?.avatar || chat.author.slice(0, 2).toUpperCase()}
                  </span>
                  @{chat.author}
                  {chat.authorLevel && <span title={`${LEVELS[chat.authorLevel].label} creator`}>{LEVELS[chat.authorLevel].icon}</span>}
                </Link>
                {chat.coauthor && (
                  <Link href={`/u/${chat.coauthor}`} className="text-white/70 hover:underline">
                    × @{chat.coauthor}
                  </Link>
                )}
                {chat.author !== me &&
                  (follows.has(chat.author) ? (
                    <button type="button" onClick={follow} className="rounded-lg px-2 py-0.5 text-xs font-semibold text-white/60 ring-1 ring-white/20 hover:text-white">
                      <L hi="Following" en="Following" />
                    </button>
                  ) : (
                    <button type="button" onClick={follow} className="rounded-lg px-2.5 py-0.5 text-xs font-semibold text-white ring-1 ring-white/70 hover:bg-white/10">
                      <L hi="Follow" en="Follow" />
                    </button>
                  ))}
              </>
            ) : (
              <span className="font-semibold text-gold">📜 Chat Itihaas</span>
            )}
            {chat.trending && <span className="rounded-full bg-coral/20 px-2 py-0.5 text-xs font-semibold text-coral">🔥 <L hi="Trending" en="Trending" /></span>}
            {chat.challenge && (
              <Link href="/challenge" className="rounded-full bg-gold/15 px-2 py-0.5 text-xs font-semibold text-gold">
                🎯 <L hi="Challenge" en="Challenge" />
              </Link>
            )}
          </p>
          <p className="line-clamp-2 text-[15px] text-sand/90">{chat.hook}</p>
          {chat.remixOf && (
            <Link href={`/chat/${chat.remixOf.slug}`} className="truncate text-xs text-dusk hover:text-white">
              🔁 <L hi="Remix" en="Remix" />: {chat.remixOf.group}
            </Link>
          )}
        </div>
      </div>

      {/* Laptop pe buttons frame ke bahar, right side */}
      <div className="hidden flex-col justify-end pb-28 lg:flex">{rail(true)}</div>
    </section>
  );
}

function fmt(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

function RailButton({ label, title, pressed, onClick, children }: { label: string; title: string; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={title} aria-pressed={pressed} className="group flex flex-col items-center gap-1">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink/85 lg:h-12 lg:w-12 text-white shadow-lg ring-1 ring-white/15 backdrop-blur transition group-hover:scale-105 group-active:scale-90">
        {children}
      </span>
      {label && <span className="text-xs font-semibold tabular-nums drop-shadow">{label}</span>}
    </button>
  );
}

function RailLink({ label, title, href, children }: { label: string; title: string; href: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={title} className="group flex flex-col items-center gap-1">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink/85 lg:h-12 lg:w-12 text-white shadow-lg ring-1 ring-white/15 backdrop-blur transition group-hover:scale-105 group-active:scale-90">
        {children}
      </span>
      <span className="text-xs font-semibold drop-shadow">{label}</span>
    </Link>
  );
}

function SheetItem({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="rounded-xl px-3 py-3 text-left font-medium hover:bg-white/10">
      {children}
    </button>
  );
}
