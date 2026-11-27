import type { Metadata } from "next";
import { Suspense } from "react";
import ChatEditor from "@/components/ChatEditor";
import { getChallengeData, getChatBySlug } from "@/lib/store";

export const metadata: Metadata = { title: "Create a chat", description: "Write your own funny history group chat, or describe an idea and let it write itself." };

// ?remix=slug  -> us chat ka remix
// ?challenge=1 -> aaj ke challenge mein entry
// ?collab=id   -> 🤝 dost ke saath milke likho
// ?idea=text   -> 📅 AI wale box mein pehle se scene (Aaj ke din se)
export default function BanaoPage({ searchParams }: PageProps<"/banao">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-20 h-10 w-48 animate-pulse rounded-xl bg-white/10" aria-label="Loading" />}>
      <Banao searchParams={searchParams} />
    </Suspense>
  );
}

async function Banao({ searchParams }: { searchParams: PageProps<"/banao">["searchParams"] }) {
  const sp = await searchParams;
  const remixSlug = typeof sp.remix === "string" ? sp.remix : undefined;
  const [base, { today }] = await Promise.all([remixSlug ? getChatBySlug(remixSlug) : undefined, getChallengeData()]);
  const remix = base && { slug: base.slug, group: base.group, era: base.era, category: base.category, members: base.members, lines: base.lines };
  const collabId = typeof sp.collab === "string" && /^[a-f0-9]{12}$/.test(sp.collab) ? sp.collab : undefined;
  const idea = typeof sp.idea === "string" ? sp.idea.slice(0, 300) : undefined;
  return <ChatEditor key={collabId ?? remixSlug ?? idea ?? "new"} remix={remix} challenge={today} joinChallenge={sp.challenge === "1"} collabId={collabId} idea={idea} />;
}
