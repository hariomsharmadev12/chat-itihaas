// 🔔 Roz ka notification bhejna (Web Push). Keys: NEXT_PUBLIC_VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY
import "server-only";
import webpush from "web-push";
import { deletePushSub, fetchPushSubs, type PushSub } from "./db";

export const pushReady = Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);

let configured = false;
function setup() {
  if (configured) return;
  webpush.setVapidDetails(
    `mailto:${process.env.CONTACT_EMAIL || "contact@example.com"}`,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  configured = true;
}

export type PushMessage = { title: string; body: string; url: string; tag?: string };

// Har subscriber ko uski bhasha mein message. Purane/band phone list se hata do.
export async function sendToAll(messageFor: (lang: PushSub["lang"]) => PushMessage) {
  if (!pushReady) throw new Error("VAPID keys set nahi hain (.env.local dekho)");
  setup();
  let after = 0;
  let sent = 0;
  let removed = 0;
  let failed = 0;
  for (;;) {
    const subs = await fetchPushSubs(after);
    if (subs.length === 0) break;
    after = subs[subs.length - 1].id;
    await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(messageFor(s.lang)), {
            TTL: 60 * 60 * 12,
            urgency: "normal",
          });
          sent++;
        } catch (err) {
          const code = (err as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) {
            await deletePushSub(s.endpoint).catch(() => {});
            removed++;
          } else {
            failed++;
            console.warn("[push]", code, err instanceof Error ? err.message : err);
          }
        }
      }),
    );
  }
  return { sent, removed, failed };
}
