// 🔔 Browser ka push subscription save / delete
import type { NextRequest } from "next/server";
import { deletePushSub, savePushSub } from "@/lib/db";
import { deviceId } from "@/lib/me";

const b64 = /^[A-Za-z0-9_-]+={0,2}$/;

function parse(body: unknown) {
  const b = body as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown }; lang?: unknown };
  const endpoint = typeof b?.endpoint === "string" ? b.endpoint : "";
  let ok = endpoint.length < 1000;
  try {
    ok &&= new URL(endpoint).protocol === "https:";
  } catch {
    ok = false;
  }
  const p256dh = typeof b?.keys?.p256dh === "string" ? b.keys.p256dh : "";
  const auth = typeof b?.keys?.auth === "string" ? b.keys.auth : "";
  ok &&= b64.test(p256dh) && p256dh.length < 200 && b64.test(auth) && auth.length < 100;
  const lang = b?.lang === "hi" || b?.lang === "hd" ? b.lang : "en";
  return ok ? { endpoint, p256dh, auth, lang } : null;
}

export async function POST(req: NextRequest) {
  const sub = parse(await req.json().catch(() => null));
  if (!sub) return Response.json({ error: "Galat subscription" }, { status: 400 });
  try {
    await savePushSub(sub, await deviceId());
    return Response.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    console.error("[push] save", msg);
    return Response.json({ error: msg.startsWith("SCHEMA: ") ? msg.slice(8) : "Save nahi hua" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { endpoint?: unknown } | null;
  if (typeof body?.endpoint !== "string") return Response.json({ error: "endpoint?" }, { status: 400 });
  await deletePushSub(body.endpoint).catch(() => {});
  return Response.json({ ok: true });
}
