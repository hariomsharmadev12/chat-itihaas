import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ChatPlayer from "@/components/ChatPlayer";
import Comments from "@/components/Comments";
import { Era, L } from "@/components/lang";
import { Avatar } from "@/components/ChatLine";
import { characterForMember } from "@/lib/characters";
import { getAllChats, getChatBySlug, getNextChat } from "@/lib/store";

// Build ke waqt har chat ka page pehle se ban jaata hai (fast + Google friendly)
// Naye AI chats (build ke baad bane) pehli visit pe bante hain aur phir save ho jaate hain
export async function generateStaticParams() {
  return (await getAllChats()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/chat/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const chat = await getChatBySlug(slug);
  if (!chat) return {};
  const en = chat.en;
  const title = en?.group || chat.group;
  const description = `${en?.hook || chat.hook} · ${chat.era} · ✅ ${(en?.fact || chat.fact.text).slice(0, 110)}`;
  return {
    title,
    description,
    alternates: { canonical: `/chat/${chat.slug}` },
    openGraph: { title: `${title} · Chat Itihaas`, description, type: "article", url: `/chat/${chat.slug}` },
    twitter: { card: "summary_large_image", title: `${title} · Chat Itihaas`, description },
  };
}

// Naya AI chat (build ke baad bana) ho toh slug pehle se pata nahi hota.
// Isliye pehle skeleton turant dikhta hai, phir chat aa jaata hai (Next.js 16 ka instant navigation)
export default function ChatPage({ params }: PageProps<"/chat/[slug]">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ChatView params={params} />
    </Suspense>
  );
}

function ChatSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 lg:px-10 lg:py-8" aria-busy="true" aria-label="Loading chat">
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col lg:min-h-[70vh] lg:max-w-3xl lg:overflow-clip lg:rounded-3xl lg:shadow-2xl lg:ring-1 lg:ring-white/15">
        <header className="flex items-center gap-3 bg-ink px-3 pt-[max(env(safe-area-inset-top),12px)] pb-3 lg:px-5 lg:pt-4 lg:pb-4">
          <span className="h-11 w-11 rounded-full bg-ink-2" />
          <span className="h-10 w-10 animate-pulse rounded-full bg-ink-3" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-40 animate-pulse rounded bg-ink-3" />
            <span className="h-3 w-24 animate-pulse rounded bg-ink-3" />
          </span>
        </header>
        <div className="flex flex-1 flex-col gap-3 bg-night/80 p-4">
          {[60, 45, 70, 35].map((w, i) => (
            <span
              key={i}
              className={`h-12 animate-pulse rounded-2xl bg-white/10 ${i % 2 ? "self-end" : "self-start"}`}
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </main>
      <aside className="hidden w-80 shrink-0 lg:block">
        <div className="glass h-64 animate-pulse rounded-3xl" />
      </aside>
    </div>
  );
}

async function ChatView({ params }: { params: PageProps<"/chat/[slug]">["params"] }) {
  const { slug } = await params;
  const chat = await getChatBySlug(slug);
  if (!chat) notFound();
  const next = await getNextChat(slug);
  const chats = await getAllChats();
  const others = chat.members.length > 2 ? `, +${chat.members.length - 2}` : "";
  const more = chats.filter((c) => c.slug !== chat.slug).slice(0, 4);
  const talkers = [...new Map(chat.members.map((m) => characterForMember(m.name)).filter((c) => c !== undefined).map((c) => [c.id, c])).values()].slice(0, 2);

  return (
    // Phone: poori screen chat. Laptop: beech mein chat ka card, right mein group info + aur chats
    <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 lg:px-10 lg:py-8">
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col lg:min-h-0 lg:max-w-3xl lg:overflow-clip lg:rounded-3xl lg:shadow-2xl lg:ring-1 lg:ring-white/15">
        <header className="sticky top-0 z-10 flex items-center gap-3 bg-ink px-3 pt-[max(env(safe-area-inset-top),12px)] pb-3 text-white lg:px-5 lg:pt-4 lg:pb-4">
          <Link href="/" aria-label="Back to home" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink-2">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <Avatar label={chat.members[0].short} color={chat.cover} />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[17px] font-semibold lg:text-xl">
              <L hi={chat.group} en={chat.en?.group ?? chat.group} hd={chat.hd?.group ?? chat.group} />
            </h1>
            <p className="truncate text-[13px] text-[#c9d2e6]">
              {chat.members.slice(0, 2).map((m) => m.name).join(", ")}
              {others}
            </p>
          </div>
          <span className="flex flex-col items-end gap-1">
            <span className="rounded-full bg-ink-3 px-2.5 py-1 text-xs font-semibold"><Era e={chat.era} /></span>
            {chat.author ? (
              <Link href={`/u/${chat.author}`} className="text-[11px] font-semibold text-gold hover:underline">
                @{chat.author}
                {chat.coauthor ? ` × @${chat.coauthor}` : ""}
              </Link>
            ) : (
              <span className="text-[11px] text-[#c9d2e6]">📜 Chat Itihaas</span>
            )}
          </span>
        </header>

        <ChatPlayer key={chat.slug} chat={chat} next={{ slug: next.slug, group: next.group }} />

        {/* 🤖 Is chat ke kirdaar se seedha baat */}
        {talkers.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-white/10 bg-ink px-4 py-3">
            {talkers.map((c) => (
              <Link key={c.id} href={`/baat/${c.id}`} className="flex min-h-10 items-center gap-2 rounded-full bg-white/10 py-1 pr-4 pl-1 text-sm font-semibold text-white hover:bg-white/20">
                <span className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: c.color }}>
                  {c.emoji}
                </span>
                <L hi={`${c.name} se baat karo →`} en={`Chat with ${c.name} →`} hd={`${c.hd} से बात करो →`} />
              </Link>
            ))}
          </div>
        )}

        {/* 💬 Comments (roast replies) */}
        <section id="comments" aria-label="Comments" className="flex max-h-[75vh] min-h-72 flex-col border-t border-white/10 bg-ink text-white">
          <h2 className="px-4 pt-4 font-display text-lg font-bold">💬 <L hi="Comments" en="Comments" /> {chat.comments ? `(${chat.comments})` : ""}</h2>
          <Comments slug={chat.slug} />
        </section>
      </main>

      {/* Sirf laptop pe */}
      <aside className="sticky top-8 hidden w-80 shrink-0 flex-col gap-6 self-start lg:flex">
        <section className="glass rounded-3xl p-5">
          <h2 className="font-semibold">
            <L hi="Group members" en="Group members" /> ({chat.members.length})
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {chat.members.map((m) => (
              <li key={m.name} className="flex items-center gap-3">
                <Avatar label={m.short} color={m.color} size={36} />
                <span className="font-medium text-white/90">{m.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">
            <L hi="Aur chats" en="More chats" />
          </h2>
          {more.map((c) => (
            <Link
              key={c.slug}
              href={`/chat/${c.slug}`}
              className="glass rounded-2xl p-4 transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              <span className="block truncate font-semibold">
                <L hi={c.group} en={c.en?.group ?? c.group} hd={c.hd?.group ?? c.group} />
              </span>
              <span className="line-clamp-2 text-sm text-white/60">
                <L hi={c.hook} en={c.en?.hook ?? c.hook} hd={c.hd?.hook ?? c.hook} />
              </span>
            </Link>
          ))}
        </section>
      </aside>
    </div>
  );
}
