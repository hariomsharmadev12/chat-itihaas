import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProfileSkeleton from "@/components/ProfileSkeleton";
import ProfileView from "@/components/ProfileView";
import { getCreatorProfile } from "@/lib/store";

export async function generateMetadata({ params }: PageProps<"/u/[name]">): Promise<Metadata> {
  const name = decodeURIComponent((await params).name).toLowerCase();
  const p = await getCreatorProfile(name);
  const description = p ? `${p.chats.length} chats · ${p.followers.length} followers · ${p.bio || "Chat Itihaas creator"}` : undefined;
  return {
    title: `@${name}`,
    description,
    alternates: { canonical: `/u/${encodeURIComponent(name)}` },
    openGraph: { title: `@${name} · Chat Itihaas`, description, url: `/u/${encodeURIComponent(name)}`, type: "profile" },
  };
}

// 👤 Kisi bhi creator ka Insta jaisa profile
export default function CreatorPage({ params }: PageProps<"/u/[name]">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Creator params={params} />
    </Suspense>
  );
}

async function Creator({ params }: { params: PageProps<"/u/[name]">["params"] }) {
  const name = decodeURIComponent((await params).name).toLowerCase();
  const profile = await getCreatorProfile(name);
  if (!profile) notFound();
  return <ProfileView profile={profile} />;
}
