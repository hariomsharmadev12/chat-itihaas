"use client";

// Background wale kaam: normal fetch (Server Action nahi), taaki page badalna kabhi na atke
import type { CollabState, ChatHit } from "@/app/actions";
import type { ChatEn } from "@/lib/chats";
import type { CommentRow, CreatorHit } from "@/lib/db";

async function q<T>(params: Record<string, string>): Promise<T> {
  const res = await fetch(`/api/q?${new URLSearchParams(params)}`, { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export const apiTranslate = (slug: string, lang: "en" | "hd") => q<{ en?: ChatEn; error?: string }>({ fn: "translate", slug, lang });
export const apiSearch = (term: string) => q<{ users: CreatorHit[]; chats: ChatHit[] }>({ fn: "search", q: term });
export const apiComments = (slug: string) => q<{ comments: CommentRow[]; me: string | null; owner: string | null; error?: string }>({ fn: "comments", slug });
export const apiActivity = () => q<{ at: string | null }>({ fn: "activity" });
export const apiFollowing = () => q<{ me: string | null; following: string[] }>({ fn: "following" });
export const apiCollab = (id: string) => q<{ state?: CollabState; error?: string }>({ fn: "collab", id });
