// 🔑 Recovery code: login ke bina account doosre phone/browser pe wapas laana.
// Code sirf ek baar user ko dikhta hai. Database mein:
//   recovery_hash = code ka hash (code dhoondhne ke liye)
//   recovery_enc  = browser ka secret, code se hi lock (AES-GCM). Code ke bina koi nahi khol sakta.
import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt, scryptSync } from "node:crypto";

// Crockford base32: 0/O aur 1/I/L jaise confusing akshar nahi
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const LEN = 12; // 12 akshar = 60 bit, andaaze se nahi milega

export function newCode() {
  let s = "";
  for (let i = 0; i < LEN; i++) s += ABC[randomInt(ABC.length)];
  return pretty(s);
}

export function pretty(s: string) {
  return s.match(/.{1,4}/g)!.join("-");
}

// User ne kaise bhi likha ho (chhote akshar, space, O/0) -> saaf code, ya null
export function cleanCode(raw: string): string | null {
  const s = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
    .replace(/U/g, "V");
  if (s.length !== LEN || [...s].some((c) => !ABC.includes(c))) return null;
  return s;
}

export function codeHash(code: string) {
  return createHash("sha256").update(`ci-recovery:${code}`).digest("hex");
}

function key(code: string) {
  return scryptSync(code, "chat-itihaas-recovery", 32);
}

export function lockSecret(secret: string, code: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(code), iv);
  const enc = Buffer.concat([c.update(secret, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}

export function unlockSecret(locked: string, code: string): string | null {
  try {
    const [iv, tag, enc] = locked.split(".").map((p) => Buffer.from(p, "base64url"));
    const d = createDecipheriv("aes-256-gcm", key(code), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}
