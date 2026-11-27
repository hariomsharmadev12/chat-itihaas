import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import TalkChat from "@/components/TalkChat";
import { CHARACTERS, characterById } from "@/lib/characters";

export function generateStaticParams() {
  return CHARACTERS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/baat/[id]">): Promise<Metadata> {
  const c = characterById((await params).id);
  if (!c) return {};
  const title = `Chat with ${c.name} ${c.emoji}`;
  const description = `${c.name} (${c.years}): ${c.who.en}. Ask anything, get a funny answer with a real fact.`;
  return {
    title,
    description,
    alternates: { canonical: `/baat/${c.id}` },
    openGraph: { title: `${title} · Chat Itihaas`, description, url: `/baat/${c.id}` },
  };
}

// 💬 Ek character se baat
export default function TalkPage({ params }: PageProps<"/baat/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-96 w-full max-w-2xl animate-pulse rounded-3xl bg-white/5" />}>
      <Talk params={params} />
    </Suspense>
  );
}

async function Talk({ params }: { params: PageProps<"/baat/[id]">["params"] }) {
  const c = characterById((await params).id);
  if (!c) notFound();
  return <TalkChat character={c} />;
}
