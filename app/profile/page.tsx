import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileOnboard from "@/components/ProfileOnboard";
import ProfileSkeleton from "@/components/ProfileSkeleton";
import ProfileView from "@/components/ProfileView";
import { creatorName, dbWritable, fetchActivity } from "@/lib/db";
import { deviceId } from "@/lib/me";
import { getAllChats, getCreatorProfile } from "@/lib/store";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

// 👤 Mera profile (Insta ka aakhri tab): mere chats, saved, liked, activity
export default function MyProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Mine searchParams={searchParams} />
    </Suspense>
  );
}

async function Mine({ searchParams }: { searchParams: PageProps<"/profile">["searchParams"] }) {
  const [sp, device] = await Promise.all([searchParams, deviceId()]);
  const name = device && dbWritable ? await creatorName(device).catch(() => null) : null;
  if (!name) return <ProfileOnboard />;

  const [profile, activity, all] = await Promise.all([getCreatorProfile(name), fetchActivity(name), getAllChats()]);
  const tab = typeof sp.tab === "string" && ["chats", "saved", "liked", "activity"].includes(sp.tab) ? (sp.tab as "chats") : "chats";
  return (
    <ProfileView
      isMe
      initialTab={tab}
      activity={activity}
      library={all}
      profile={profile ?? { name, bio: "", avatar: "", color: "#d48a1e", chats: [], likes: 0, followers: [], following: [], badges: [] }}
    />
  );
}
