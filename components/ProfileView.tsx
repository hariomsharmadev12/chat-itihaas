"use client";

import { RecoveryCard } from "./Recovery";
import { PushToggle } from "./Push";
import { openTour } from "./Welcome";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toggleFollow, updateProfile } from "@/app/actions";
import { localize, type Chat } from "@/lib/chats";
import type { Activity } from "@/lib/db";
import { AVATARS, BIO_MAX, PROFILE_COLORS } from "@/lib/profile";
import type { Profile } from "@/lib/store";
import CardArt from "./CardArt";
import { markActivitySeen } from "./activityDot";
import { useStreak } from "./streak";
import { useFollowSync } from "./follow";
import { agoText } from "@/lib/i18n";
import { L, pick, useLang, useMsg, useT } from "./lang";
import { FOLLOWING_KEY, LIKED_KEY, ME_KEY, SAVED_KEY, useLocal, useLocalSet } from "./local";

type Tab = "chats" | "remix" | "challenge" | "saved" | "liked" | "activity";

// 👤 Insta jaisa profile: avatar, stats, bio, follow, grid
export default function ProfileView({
  profile,
  isMe = false,
  activity = [],
  library = [],
  initialTab = "chats",
}: {
  profile: Profile;
  isMe?: boolean;
  activity?: Activity[];
  library?: Chat[];
  initialTab?: Tab;
}) {
  useFollowSync();
  const router = useRouter();
  const [me] = useLocal(ME_KEY);
  const following = useLocalSet(FOLLOWING_KEY);
  const lang = useLang();
  const t = (hi: string, en: string, hd?: string) => pick(lang, hi, en, hd);
  const tm = useMsg();
  const own = isMe || me === profile.name;
  const iFollow = following.has(profile.name);
  // Follow dabate hi ginti badle (server baad mein confirm karta hai)
  const wasFollowing = profile.followers.includes(me);
  const followers = profile.followers.length + (iFollow && !wasFollowing ? 1 : 0) - (!iFollow && wasFollowing ? 1 : 0);

  const [tab, setTab] = useState<Tab>(initialTab);
  const streak = useStreak();
  useEffect(() => {
    if (initialTab === "activity") markActivitySeen();
  }, [initialTab]);
  const [sheet, setSheet] = useState<"followers" | "following" | "edit" | null>(null);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2400);
  };

  async function follow() {
    setBusy(true);
    const want = !iFollow;
    following.toggle(profile.name, want);
    const r = await toggleFollow(profile.name);
    setBusy(false);
    if (r.following === undefined) {
      following.toggle(profile.name, !want);
      if (r.needName) router.push("/profile");
      else flash(r.error ? tm(r.error) : t("Follow nahi hua", "Couldn't follow", "फ़ॉलो नहीं हुआ"));
      return;
    }
    following.toggle(profile.name, r.following);
    if (r.following) flash(t(`Ab tum @${profile.name} ko follow kar rahe ho 🎉`, `You now follow @${profile.name} 🎉`, `अब तुम @${profile.name} को फ़ॉलो कर रहे हो 🎉`));
  }

  async function share() {
    const url = new URL(`/u/${profile.name}`, location.origin).toString();
    try {
      if (navigator.share) await navigator.share({ title: `@${profile.name} · Chat Itihaas`, url });
      else {
        await navigator.clipboard.writeText(url);
        flash(t("Profile link copy ho gaya ✅", "Profile link copied ✅"));
      }
    } catch {
      // band kar diya
    }
  }

  const tabs: { key: Tab; icon: string; label: string }[] = [
    { key: "chats", icon: "▦", label: t("Chats", "Chats", "चैट") },
    { key: "remix", icon: "🔁", label: t("Remix", "Remix") },
    { key: "challenge", icon: "🎯", label: t("Challenge", "Challenge") },
    ...(own && isMe
      ? [
          { key: "saved" as const, icon: "🔖", label: t("Saved", "Saved") },
          { key: "liked" as const, icon: "❤️", label: t("Liked", "Liked", "पसंद") },
          { key: "activity" as const, icon: "🔔", label: t("Activity", "Activity", "एक्टिविटी") },
        ]
      : []),
  ];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col bg-night/80 pb-10 backdrop-blur-md lg:my-6 lg:min-h-0 lg:rounded-3xl lg:px-10 lg:py-10 lg:ring-1 lg:ring-white/10">
      {/* Phone: upar @naam wali patti */}
      <div className="sticky top-0 z-10 flex items-center gap-2 bg-night/85 px-4 pt-[max(env(safe-area-inset-top),12px)] pb-3 backdrop-blur-xl lg:hidden">
        <button type="button" onClick={() => router.back()} aria-label={t("Wapas", "Back")} className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1 className="truncate font-display text-xl font-extrabold">@{profile.name}</h1>
      </div>

      {/* Header: avatar + stats + bio + buttons */}
      <header className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-4 px-4 pt-3 lg:grid-cols-[auto_1fr] lg:gap-x-14 lg:px-0 lg:pt-0">
        <Avatar profile={profile} size="lg" ring={profile.chats.some((c) => isToday(c.createdAt))} />

        <div className="flex flex-col gap-4">
          <div className="hidden items-center gap-4 lg:flex">
            <h1 className="font-display text-2xl font-extrabold">@{profile.name}</h1>
            <Buttons own={own} iFollow={iFollow} busy={busy} onFollow={follow} onShare={share} onEdit={() => setSheet("edit")} isMe={isMe} />
          </div>
          <dl className="grid grid-cols-3 text-center lg:flex lg:gap-10 lg:text-left">
            <Stat n={profile.chats.length} label={t("chats", "chats", "चैट")} />
            <Stat n={followers} label={t("followers", "followers", "फ़ॉलोअर्स")} onClick={() => setSheet("followers")} />
            <Stat n={profile.following.length} label={t("following", "following", "फ़ॉलोइंग")} onClick={() => setSheet("following")} />
          </dl>
          <div className="hidden lg:block">
            <Bio profile={profile} />
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-3 lg:hidden">
          <Bio profile={profile} />
          <Buttons own={own} iFollow={iFollow} busy={busy} onFollow={follow} onShare={share} onEdit={() => setSheet("edit")} isMe={isMe} />
        </div>
      </header>

      {isMe && (
        <div className="mt-5 px-4 lg:px-0">
          <RecoveryCard compact />
        </div>
      )}

      {/* Highlights: chhote gol shortcuts (Insta jaisa) */}
      <div className="no-scrollbar mt-6 flex gap-5 overflow-x-auto px-4 lg:px-0">
        {[
          { icon: "❤️", label: t(`${profile.likes} likes`, `${profile.likes} likes`, `${profile.likes} लाइक`), href: undefined },
          ...(isMe && streak.count ? [{ icon: "🔥", label: t(`${streak.count} din`, `${streak.count} days`, `${streak.count} दिन`), href: undefined }] : []),
          { icon: "🎯", label: t("Challenge", "Challenge"), href: "/challenge" },
          { icon: "👑", label: t("Top", "Top", "टॉप"), href: "/top" },
          ...(own ? [{ icon: "✍️", label: t("Naya chat", "New chat"), href: "/banao" }] : [{ icon: "🔁", label: t("Remix", "Remix"), href: profile.chats[0] ? `/banao?remix=${profile.chats[0].slug}` : "/banao" }]),
        ].map((h) => {
          const inner = (
            <>
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-night/70 text-2xl ring-2 ring-white/10 ring-offset-2 ring-offset-night">{h.icon}</span>
              <span className="max-w-16 truncate text-xs text-white/80">{h.label}</span>
            </>
          );
          return h.href ? (
            <Link key={h.label} href={h.href} className="flex shrink-0 flex-col items-center gap-1.5">
              {inner}
            </Link>
          ) : (
            <span key={h.label} className="flex shrink-0 flex-col items-center gap-1.5">
              {inner}
            </span>
          );
        })}
      </div>

      {/* Tabs */}
      <div role="tablist" className="mt-6 flex border-t border-white/10 lg:justify-center lg:gap-12">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={tab === t.key}
            onClick={() => {
              setTab(t.key);
              if (t.key === "activity") markActivitySeen();
            }}
            className={`-mt-px flex min-h-12 flex-1 items-center justify-center gap-2 border-t-2 text-sm font-semibold tracking-wide uppercase transition lg:flex-none ${
              tab === t.key ? "border-white text-white" : "border-transparent text-white/45 hover:text-white/80"
            }`}
          >
            <span aria-hidden className="text-base">
              {t.icon}
            </span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-1 px-0.5 lg:mt-3 lg:px-0">
        {tab === "chats" && <Grid chats={profile.chats} reelsOf={profile.name} empty={own ? t("Abhi koi chat nahi. Pehla chat banao!", "No chats yet. Create your first!") : t("Abhi koi chat nahi.", "No chats yet.")} cta={own} />}
        {tab === "remix" && <Grid chats={profile.chats.filter((c) => c.remixOf)} reelsOf={profile.name} empty={t("Koi remix nahi. Kisi bhi chat pe 🔁 dabao.", "No remixes. Tap 🔁 on any chat.")} />}
        {tab === "challenge" && <Grid chats={profile.chats.filter((c) => c.challenge)} reelsOf={profile.name} empty={t("Abhi kisi challenge mein hissa nahi liya.", "No challenge entries yet.")} cta={own} />}
        {tab === "saved" && <LocalGrid storeKey={SAVED_KEY} library={library} empty={t("Swipe mein 🔖 dabao, chat yahan aa jaayega.", "Tap 🔖 in Reels to save chats here.")} />}
        {tab === "liked" && <LocalGrid storeKey={LIKED_KEY} library={library} empty={t("Jo chats ❤️ karoge, yahan dikhenge.", "Chats you ❤️ show up here.")} />}
        {tab === "activity" && <ActivityList items={activity} />}
      </div>

      {(sheet === "followers" || sheet === "following") && (
        <Sheet title={sheet === "followers" ? "Followers" : "Following"} onClose={() => setSheet(null)}>
          <PeopleList names={sheet === "followers" ? profile.followers : profile.following} />
        </Sheet>
      )}
      {sheet === "edit" && (
        <Sheet title={t("Profile edit karo", "Edit profile")} onClose={() => setSheet(null)}>
          <EditProfile
            profile={profile}
            onSaved={() => {
              setSheet(null);
              flash(t("Profile save ho gaya ✅", "Profile saved ✅"));
              router.refresh();
            }}
          />
        </Sheet>
      )}

      {toast && (
        <p role="status" className="pop-in fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm whitespace-nowrap text-white shadow-xl ring-1 ring-white/15 lg:bottom-8">
          {toast}
        </p>
      )}
    </main>
  );
}

function isToday(iso?: string) {
  return Boolean(iso && Date.now() - Date.parse(iso) < 86_400_000);
}

export function Avatar({ profile, size = "md", ring = false }: { profile: Pick<Profile, "name" | "avatar" | "color">; size?: "sm" | "md" | "lg"; ring?: boolean }) {
  const px = size === "lg" ? "h-[86px] w-[86px] text-4xl lg:h-36 lg:w-36 lg:text-6xl" : size === "md" ? "h-11 w-11 text-xl" : "h-8 w-8 text-sm";
  return (
    <span className={`shrink-0 rounded-full p-[3px] ${ring ? "bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf]" : "bg-transparent"}`}>
      <span
        className={`flex items-center justify-center rounded-full border-2 border-night font-display font-extrabold text-white ${px}`}
        style={{ background: profile.color || "#d48a1e" }}
      >
        {profile.avatar || profile.name.slice(0, 2).toUpperCase()}
      </span>
    </span>
  );
}

function Stat({ n, label, onClick }: { n: number; label: string; onClick?: () => void }) {
  const body = (
    <>
      <dd className="font-display text-xl leading-none font-extrabold tabular-nums lg:inline lg:text-lg">{n}</dd>
      <dt className="text-sm text-white/70 lg:ml-1.5 lg:inline">{label}</dt>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1 lg:block">
      {body}
    </button>
  ) : (
    <div className="flex flex-col items-center gap-1 lg:block">{body}</div>
  );
}

function Bio({ profile }: { profile: Profile }) {
  const tm = useMsg();
  return (
    <div className="flex flex-col gap-1.5">
      {profile.badges.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {profile.badges.map((b) => (
            <li key={b.label} className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold">
              {b.icon} {tm(b.label)}
            </li>
          ))}
        </ul>
      )}
      {profile.bio ? <p className="text-[15px] whitespace-pre-line text-white/90">{profile.bio}</p> : null}
    </div>
  );
}

function Buttons({
  own,
  isMe,
  iFollow,
  busy,
  onFollow,
  onShare,
  onEdit,
}: {
  own: boolean;
  isMe: boolean;
  iFollow: boolean;
  busy: boolean;
  onFollow: () => void;
  onShare: () => void;
  onEdit: () => void;
}) {
  const grey = "min-h-10 flex-1 rounded-xl bg-white/10 px-5 text-sm font-semibold hover:bg-white/20 lg:flex-none";
  return (
    <div className="flex gap-2">
      {own ? (
        isMe ? (
          <button type="button" onClick={onEdit} className={grey}>
            <L hi="Edit profile" en="Edit profile" />
          </button>
        ) : (
          <Link href="/profile" className={`${grey} flex items-center justify-center`}>
            <L hi="Mera profile" en="My profile" />
          </Link>
        )
      ) : (
        <button
          type="button"
          onClick={onFollow}
          disabled={busy}
          className={`min-h-10 flex-1 rounded-xl px-6 text-sm font-semibold transition lg:flex-none ${iFollow ? "bg-white/10 hover:bg-white/20" : "bg-[#4f8cff] text-white hover:bg-[#3b78f0]"}`}
        >
          {iFollow ? <L hi="Following ✓" en="Following ✓" hd="फ़ॉलो कर रहे ✓" /> : <L hi="Follow" en="Follow" />}
        </button>
      )}
      <button type="button" onClick={onShare} className={grey}>
        <L hi="Profile share" en="Share profile" />
      </button>
    </div>
  );
}

// 3 column grid (Insta jaisa). Tile dabao toh us user ke chats Reels mein khulte hain.
function Grid({ chats, reelsOf, empty, cta }: { chats: Chat[]; reelsOf?: string; empty: string; cta?: boolean }) {
  if (!chats.length)
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-14 text-center text-white/70">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/30 text-2xl">📷</span>
        <p>{empty}</p>
        {cta && (
          <Link href="/banao" className="font-semibold text-[#6ea2ff]">
            <L hi="Chat banao" en="Create a chat" />
          </Link>
        )}
      </div>
    );
  return (
    <ul className="grid grid-cols-3 gap-0.5 lg:gap-4">
      {chats.map((c) => (
        <li key={c.slug}>
          <Tile chat={c} href={reelsOf ? `/swipe?u=${reelsOf}&c=${c.slug}` : `/chat/${c.slug}`} />
        </li>
      ))}
    </ul>
  );
}

function Tile({ chat: raw, href }: { chat: Chat; href: string }) {
  const lang = useLang();
  const chat = lang === "hi" ? raw : localize(raw, lang);
  const first = chat.lines.find((l) => l.kind === "msg");
  return (
    <Link href={href} className="group relative block aspect-[4/5] overflow-hidden bg-ink lg:rounded-xl">
      <CardArt chat={chat} />
      <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
      <span className="absolute top-2 right-2 text-white drop-shadow" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M10 8.5v7l6-3.5z" fill="currentColor" />
        </svg>
      </span>
      {(chat.challenge || chat.remixOf) && (
        <span className="absolute top-2 left-2 text-sm drop-shadow" aria-hidden>
          {chat.challenge ? "🎯" : "🔁"}
        </span>
      )}
      <span className="absolute inset-x-2 bottom-2 flex flex-col gap-1 text-left lg:inset-x-3 lg:bottom-3">
        {first && "text" in first && (
          <span className="hidden w-fit max-w-full truncate rounded-xl rounded-tl-sm bg-white px-2 py-1 text-xs text-ink sm:block">{first.text}</span>
        )}
        <span className="line-clamp-2 text-[13px] leading-tight font-bold text-white lg:text-base">{chat.group}</span>
        <span className="text-xs font-semibold text-white/90">❤️ {chat.likes ?? 0}</span>
      </span>
      <span className="absolute inset-0 bg-white/0 transition group-hover:bg-white/10" />
    </Link>
  );
}

function LocalGrid({ storeKey, library, empty }: { storeKey: string; library: Chat[]; empty: string }) {
  const set = useLocalSet(storeKey);
  const bySlug = new Map(library.map((c) => [c.slug, c]));
  const chats = [...set.list].reverse().flatMap((s) => bySlug.get(s) ?? []);
  return <Grid chats={chats} empty={empty} />;
}


function ActivityList({ items }: { items: Activity[] }) {
  const lang = useLang();
  if (!items.length)
    return (
      <p className="px-6 py-14 text-center text-white/70">
        <L hi="Abhi koi activity nahi. Chat banao, share karo, likes aayenge 🔥" en="No activity yet. Create a chat, share it, likes will come 🔥" />
      </p>
    );
  return (
    <ul className="flex flex-col px-4 py-2 lg:px-0">
      {items.map((a, i) => {
        const who = a.who ? (
          <Link href={`/u/${a.who}`} className="font-semibold hover:underline">
            @{a.who}
          </Link>
        ) : (
          <span className="font-semibold">
            <L hi="Kisi ne" en="Someone" />
          </span>
        );
        const chat = a.slug ? (
          <Link href={`/chat/${a.slug}`} className="font-semibold text-gold hover:underline">
            {a.group}
          </Link>
        ) : null;
        return (
          <li key={i} className="flex items-center gap-3 border-b border-white/5 py-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-xl" aria-hidden>
              {a.type === "like" ? "❤️" : a.type === "follow" ? "👤" : a.type === "comment" ? "💬" : a.type === "mention" ? "📣" : "🔁"}
            </span>
            <p className="min-w-0 flex-1 text-[15px]">
              {who}{" "}
              {a.type === "like" && <L hi={<>ne tumhara chat {chat} like kiya</>} en={<>liked your chat {chat}</>} hd={<>ने तुम्हारी चैट {chat} लाइक की</>} />}
              {a.type === "follow" && <L hi={<>ne tumhe follow kiya</>} en={<>started following you</>} hd={<>ने तुम्हें फ़ॉलो किया</>} />}
              {a.type === "remix" && <L hi={<>ne tumhare chat ka remix banaya: {chat}</>} en={<>remixed your chat: {chat}</>} hd={<>ने तुम्हारी चैट का रीमिक्स बनाया: {chat}</>} />}
              {a.type === "mention" && (
                <>
                  <L hi={<>ne tumhe {chat} pe tag kiya:</>} en={<>tagged you on {chat}:</>} hd={<>ने तुम्हें {chat} पर टैग किया:</>} />{" "}
                  <span className="text-white/80">&ldquo;{a.text}&rdquo;</span>
                </>
              )}
              {a.type === "comment" && (
                <>
                  <L hi={<>ne {chat} pe comment kiya:</>} en={<>commented on {chat}:</>} hd={<>ने {chat} पर कमेंट किया:</>} /> <span className="text-white/80">&ldquo;{a.text}&rdquo;</span>
                </>
              )}
              <span className="ml-1.5 text-sm text-white/50">{agoText(a.at, lang)}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="pop-in flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-ink ring-1 ring-white/10 lg:rounded-3xl"
      >
        <div className="flex items-center border-b border-white/10 px-4 py-3">
          <h2 className="flex-1 text-center font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t("Band karo", "Close", "बंद करो")} className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10">
            ✕
          </button>
        </div>
        <div className="overflow-y-auto p-4 pb-[max(env(safe-area-inset-bottom),16px)]">{children}</div>
      </div>
    </div>
  );
}

function PeopleList({ names }: { names: string[] }) {
  if (!names.length)
    return (
      <p className="py-8 text-center text-white/60">
        <L hi="Abhi koi nahi" en="Nobody yet" />
      </p>
    );
  return (
    <ul className="flex flex-col gap-1">
      {names.map((n) => (
        <li key={n}>
          <Link href={`/u/${n}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/5">
            <Avatar profile={{ name: n, avatar: "", color: "#3a4664" }} size="md" />
            <span className="font-semibold">@{n}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function EditProfile({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [avatar, setAvatar] = useState(profile.avatar);
  const [color, setColor] = useState(profile.color);
  const [bio, setBio] = useState(profile.bio);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const tm = useMsg();
  const tt = useT();

  async function save() {
    setBusy(true);
    setError("");
    const r = await updateProfile({ bio, avatar, color });
    setBusy(false);
    if (r.ok) onSaved();
    else setError(tm(r.error ?? "Save nahi hua, thodi der baad try karo"));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-center">
        <Avatar profile={{ name: profile.name, avatar, color }} size="lg" />
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold"><L hi="Avatar" en="Avatar" /></p>
        <div className="grid grid-cols-7 gap-1.5">
          <button
            type="button"
            onClick={() => setAvatar("")}
            aria-pressed={!avatar}
            className={`flex aspect-square items-center justify-center rounded-xl text-xs font-bold ${!avatar ? "bg-white/20 ring-2 ring-gold" : "bg-white/5 hover:bg-white/10"}`}
          >
            {profile.name.slice(0, 2).toUpperCase()}
          </button>
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAvatar(a)}
              aria-pressed={avatar === a}
              className={`flex aspect-square items-center justify-center rounded-xl text-2xl ${avatar === a ? "bg-white/20 ring-2 ring-gold" : "bg-white/5 hover:bg-white/10"}`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">
          <L hi="Rang" en="Colour" />
        </p>
        <div className="flex flex-wrap gap-2">
          {PROFILE_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Rang ${c}`}
              aria-pressed={color === c}
              className={`h-10 w-10 rounded-full ${color === c ? "ring-2 ring-white ring-offset-2 ring-offset-ink" : ""}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="flex justify-between text-sm font-semibold">
          <L hi="Bio" en="Bio" />{" "}
          <span className="font-normal text-white/50 tabular-nums">
            {bio.length}/{BIO_MAX}
          </span>
        </span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value.slice(0, BIO_MAX))}
          rows={3}
          placeholder={tt("Itihaas ka sabse bada roaster 🔥", "History's biggest roaster 🔥", "इतिहास का सबसे बड़ा रोस्टर 🔥")}
          className="rounded-xl bg-white px-3 py-2.5 text-ink outline-none focus:ring-2 focus:ring-gold"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-[#ffc9c0]">
          {error}
        </p>
      )}
      <button type="button" onClick={save} disabled={busy} className="min-h-12 rounded-xl bg-[#4f8cff] font-semibold text-white disabled:opacity-60">
        {busy ? <L hi="Save ho raha hai…" en="Saving…" /> : "Save"}
      </button>
      <RecoveryCard />
      <PushToggle />
      <button type="button" onClick={openTour} className="min-h-11 rounded-xl bg-white/5 px-4 text-left text-sm font-semibold ring-1 ring-white/10 hover:bg-white/10">
        ❓ {tt("App kaise chalaye? Tour dobara dekho", "How to use the app? Watch the tour again", "ऐप कैसे चलाएँ? टूर दोबारा देखो")}
      </button>
    </div>
  );
}
