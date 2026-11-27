// 🛡️ Admin: sirf .env.local ke ADMIN_PASSWORD wala andar aa sakta hai
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ci_admin";

function token() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.length < 8) return null;
  return createHash("sha256").update(`chat-itihaas-admin:${pw}:${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`).digest("hex");
}

export const adminReady = () => token() !== null;

export async function isAdmin() {
  const t = token();
  const got = (await cookies()).get(COOKIE)?.value;
  if (!t || !got || got.length !== t.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(t));
}

export async function adminLoginCookie(password: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.length < 8) return false;
  const a = Buffer.from(createHash("sha256").update(password).digest("hex"));
  const b = Buffer.from(createHash("sha256").update(pw).digest("hex"));
  if (!timingSafeEqual(a, b)) return false;
  (await cookies()).set(COOKIE, token()!, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 12, path: "/" });
  return true;
}

export async function adminLogoutCookie() {
  (await cookies()).delete(COOKIE);
}
