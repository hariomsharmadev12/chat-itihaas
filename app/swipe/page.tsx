import type { Metadata } from "next";
import { Suspense } from "react";
import Reels from "@/components/Reels";
import { getCreatorChats, getExamData, getFeedFor, getSeries } from "@/lib/store";

export const metadata: Metadata = { title: "Reels", description: "Swipe through funny history chats like Reels." };

// Reels jaisa feed: logon ke chats aur AI ke chats mix mein (components/Reels.tsx)
// ?u=naam&c=slug -> sirf us creator ke chats, us chat se shuru (profile grid se)
// ?mode=facts -> sirf Facts (AI + humare), ?mode=log -> sirf logon ke chats
export default function SwipePage({ searchParams }: PageProps<"/swipe">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-6 h-[80dvh] w-full max-w-[500px] animate-pulse rounded-3xl bg-white/5" />}>
      <Feed searchParams={searchParams} />
    </Suspense>
  );
}

async function Feed({ searchParams }: { searchParams: PageProps<"/swipe">["searchParams"] }) {
  const sp = await searchParams;
  const user = typeof sp.u === "string" && /^[a-z0-9_]{3,20}$/.test(sp.u) ? sp.u : undefined;
  const start = typeof sp.c === "string" ? sp.c : undefined;
  if (user) {
    const chats = await getCreatorChats(user);
    if (chats.length) return <Reels key={user} chats={chats} start={start} back={{ href: `/u/${user}`, label: `@${user}` }} />;
  }
  // 📺 Series / 📖 Exam ke reels
  if (typeof sp.series === "string") {
    const s = await getSeries(sp.series);
    if (s?.episodes.length) return <Reels key={`s-${s.id}`} chats={s.episodes} start={start} back={{ href: `/series/${s.id}`, label: s.en }} />;
  }
  if (typeof sp.exam === "string") {
    const board = sp.exam;
    const chats = (await getExamData()).filter((t) => t.board === board && t.chat).map((t) => t.chat!);
    if (chats.length) return <Reels key={`e-${board}`} chats={chats} start={start} back={{ href: "/exam", label: board }} />;
  }
  const mode = sp.mode === "facts" || sp.mode === "log" ? sp.mode : undefined;
  const back = mode === "facts" ? { href: "/facts", label: "Facts" } : mode === "log" ? { href: "/log", label: "Logon ke" } : undefined;
  const chats = await getFeedFor(mode);
  if (!chats.length) return <Reels key="all" chats={await getFeedFor()} start={start} />;
  return <Reels key={mode ?? "all"} chats={chats} start={start} back={back} />;
}
