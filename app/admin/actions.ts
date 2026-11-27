"use server";

// 🛡️ Admin ke kaam (har kaam se pehle password wali cookie check)
import { updateTag } from "next/cache";
import { adminLoginCookie, adminLogoutCookie, isAdmin } from "@/lib/admin";
import { clearReports, deleteCommentDb, setChatStatus, type ChatStatus } from "@/lib/db";
import { CHATS_TAG } from "@/lib/store";

const slugOk = (s: string) => /^[a-z0-9-]{1,90}$/.test(s);

export async function adminLogin(password: string): Promise<{ ok: boolean }> {
  await new Promise((r) => setTimeout(r, 600)); // password guess karna dheema ho
  return { ok: await adminLoginCookie(String(password ?? "")) };
}

export async function adminLogout() {
  await adminLogoutCookie();
}

export async function adminSetStatus(slug: string, status: ChatStatus): Promise<{ ok: boolean; error?: string }> {
  if (!(await isAdmin())) return { ok: false, error: "Login karo" };
  if (!slugOk(slug) || !["published", "pending", "rejected"].includes(status)) return { ok: false, error: "Galat request" };
  try {
    await setChatStatus(slug, status);
    if (status === "published") await clearReports(slug);
    updateTag(CHATS_TAG);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err instanceof Error ? err.message : err).slice(0, 200) };
  }
}

export async function adminClearReports(slug: string): Promise<{ ok: boolean }> {
  if (!(await isAdmin()) || !slugOk(slug)) return { ok: false };
  await clearReports(slug);
  return { ok: true };
}

export async function adminDeleteComment(id: number): Promise<{ ok: boolean }> {
  if (!(await isAdmin()) || !Number.isInteger(id)) return { ok: false };
  try {
    await deleteCommentDb(id);
    updateTag(CHATS_TAG);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
