// Profile ke options + rules (browser aur server dono yahi use karte hain)
import { findBadWords } from "./badwords";

export const AVATARS = ["🦁", "🐯", "🦊", "🐼", "🐸", "🐵", "🦉", "🐢", "🦖", "🐙", "👑", "🗿", "🏛️", "🕌", "🚀", "🪐", "🌙", "🔥", "⚡", "🎯", "🏏", "🎬", "📜", "🧠", "🤓", "😎", "🥷", "👻"];
export const PROFILE_COLORS = ["#d48a1e", "#c2412d", "#b0306a", "#8b3fa8", "#1f6fb2", "#2e7d5b", "#8a5300", "#3a4664"];
export const BIO_MAX = 150;

export function checkProfile(p: { bio: string; avatar: string; color: string }): { value?: { bio: string; avatar: string; color: string }; error?: string } {
  const bio = String(p.bio ?? "").replace(/\s+/g, " ").trim().slice(0, BIO_MAX);
  if (findBadWords(bio).length) return { error: "Bio mein gaali nahi 😅" };
  if (/(\+?91[\s-]?)?[6-9]\d{9}\b/.test(bio) || /[\w.+-]+@[\w-]+\.[\w.]+/.test(bio) || /https?:\/\//i.test(bio))
    return { error: "Bio mein phone, email ya link mat daalo" };
  const avatar = AVATARS.includes(p.avatar) ? p.avatar : "";
  const color = PROFILE_COLORS.includes(p.color) ? p.color : PROFILE_COLORS[0];
  return { value: { bio, avatar, color } };
}
