// Bina login ke "main kaun hoon": browser mein ek random secret cookie.
// Database mein sirf uska hash jaata hai, taaki cookie leak na ho sake.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ci_uid";

const SECRET_RE = /^[a-f0-9]{48}$/;
const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 730, // 2 saal
  path: "/",
};

export function idFromSecret(secret: string) {
  return createHash("sha256").update(`chat-itihaas:${secret}`).digest("hex").slice(0, 40);
}

// 🔑 Recovery code ke liye: is browser ka secret padho / naya secret lagao
export async function readSecret(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  return v && SECRET_RE.test(v) ? v : null;
}
export async function setSecret(secret: string) {
  if (!SECRET_RE.test(secret)) throw new Error("bad secret");
  (await cookies()).set(COOKIE, secret, COOKIE_OPTS);
}

export async function deviceId({ create = false } = {}): Promise<string | null> {
  const jar = await cookies();
  let secret = jar.get(COOKIE)?.value;
  if (!secret || !SECRET_RE.test(secret)) {
    if (!create) return null;
    secret = randomBytes(24).toString("hex");
    jar.set(COOKIE, secret, COOKIE_OPTS);
  }
  return idFromSecret(secret);
}

// India ki tareekh, jaise "2026-11-26"
export function istDay(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

// Aaj India mein raat 12 baje ka time (UTC ISO)
export function istMidnightIso(d = new Date()) {
  return new Date(`${istDay(d)}T00:00:00+05:30`).toISOString();
}
