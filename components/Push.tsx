"use client";

// 🔔 Roz ka reminder (Web Push). Phone/laptop browser se "Allow" karna padta hai.
import { useEffect, useState } from "react";
import { useLang, useMsg, useT } from "./lang";
import { useLocal } from "./local";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const DISMISS_KEY = "ci:push_no";

type State = "loading" | "unsupported" | "ios" | "denied" | "off" | "on";

function toBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function supported() {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function isIosBrowser() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

async function send(method: "POST" | "DELETE", body: unknown) {
  const res = await fetch("/api/push", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error || "Error");
}

function usePush() {
  const lang = useLang();
  const tm = useMsg();
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      if (!KEY) return setState("unsupported");
      if (!supported()) return setState(/iPhone|iPad|iPod/.test(navigator.userAgent) ? "ios" : "unsupported");
      if (isIosBrowser()) return setState("ios");
      if (Notification.permission === "denied") return setState("denied");
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (!live) return;
      setState(sub ? "on" : "off");
      // Bhasha badli ho toh server ko bata do (notification usi bhasha mein aaye)
      if (sub) send("POST", { ...sub.toJSON(), lang }).catch(() => {});
    })().catch(() => live && setState("unsupported"));
    return () => {
      live = false;
    };
  }, [lang]);

  async function turnOn() {
    setError("");
    setState("loading");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return setState(perm === "denied" ? "denied" : "off");
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(KEY) }));
      await send("POST", { ...sub.toJSON(), lang });
      setState("on");
    } catch (err) {
      setError(tm(err instanceof Error ? err.message : "Error"));
      setState("off");
    }
  }

  async function turnOff() {
    setState("loading");
    try {
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await send("DELETE", { endpoint: sub.endpoint }).catch(() => {});
        await sub.unsubscribe();
      }
    } finally {
      setState("off");
    }
  }

  return { state, error, turnOn, turnOff };
}

// Profile > Edit sheet mein: on/off switch
export function PushToggle() {
  const t = useT();
  const { state, error, turnOn, turnOff } = usePush();
  if (state === "unsupported") return null;
  const on = state === "on";
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
      <div className="flex items-center gap-3">
        <span aria-hidden className="text-2xl">🔔</span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{t("Roz yaad dilao", "Daily reminder", "रोज़ याद दिलाओ")}</h2>
          <p className="text-sm text-white/70">{t("Shaam 6 baje aaj ka Asli Fact, taaki streak na toote 🔥", "Today's real fact at 6 pm, so your streak never breaks 🔥", "शाम 6 बजे आज का असली तथ्य, ताकि स्ट्रीक न टूटे 🔥")}</p>
        </div>
        {(state === "on" || state === "off" || state === "loading") && (
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={t("Roz yaad dilao", "Daily reminder", "रोज़ याद दिलाओ")}
            disabled={state === "loading"}
            onClick={on ? turnOff : turnOn}
            className={`relative h-8 w-14 shrink-0 rounded-full transition disabled:opacity-60 ${on ? "bg-[#34c759]" : "bg-white/20"}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`} />
          </button>
        )}
      </div>
      <PushHelp state={state} />
      {error && (
        <p role="alert" className="text-sm text-[#ffc9c0]">
          {error}
        </p>
      )}
    </section>
  );
}

function PushHelp({ state }: { state: State }) {
  const t = useT();
  if (state === "ios")
    return (
      <p className="text-sm text-[#ffd9a0]">
        📲 {t("iPhone pe: Safari mein Share ⬆️ > \"Add to Home Screen\" dabao, phir wahan se app kholke ye on karo.", "On iPhone: in Safari tap Share ⬆️ > \"Add to Home Screen\", then open the app from there and turn this on.", "iPhone पर: Safari में Share ⬆️ > \"Add to Home Screen\" दबाओ, फिर वहाँ से ऐप खोलकर इसे ऑन करो।")}
      </p>
    );
  if (state === "denied")
    return (
      <p className="text-sm text-[#ffd9a0]">
        {t("Notifications block hain. Browser settings > Site settings > Notifications mein Allow karo.", "Notifications are blocked. Allow them in your browser's site settings.", "नोटिफ़िकेशन ब्लॉक हैं। ब्राउज़र की साइट सेटिंग में Allow करो।")}
      </p>
    );
  return null;
}

// Home pe chhota card: ek baar dikhta hai, "Abhi nahi" dabao toh chala jaata hai
export function PushPrompt() {
  const t = useT();
  const [no, setNo] = useLocal(DISMISS_KEY);
  const { state, error, turnOn } = usePush();
  if (no || state === "on" || state === "unsupported" || state === "denied" || state === "loading") return null;
  return (
    <section aria-label={t("Roz yaad dilao", "Daily reminder")} className="px-4 lg:px-0">
      <div className="flex items-start gap-3 rounded-2xl bg-gradient-to-r from-[#1d2a4a]/90 to-[#2a1430]/90 p-3.5 ring-1 ring-white/10 lg:items-center lg:p-4">
        <span aria-hidden className="bob text-2xl lg:text-3xl">🔔</span>
        <div className="flex min-w-0 flex-1 flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{t("Roz shaam ek fact, seedha phone pe?", "One fact every evening, right on your phone?", "रोज़ शाम एक तथ्य, सीधे फ़ोन पर?")}</p>
            {state === "ios" ? (
              <PushHelp state="ios" />
            ) : (
              <p className="text-sm text-white/70">{t("6 baje ek notification. Kabhi bhi band kar sakte ho.", "One notification at 6 pm. Turn it off any time.", "6 बजे एक नोटिफ़िकेशन। कभी भी बंद कर सकते हो।")}</p>
            )}
            {error && <p className="text-sm text-[#ffc9c0]">{error}</p>}
          </div>
          <div className="flex gap-2">
            {state === "off" && (
              <button type="button" onClick={turnOn} className="min-h-10 rounded-xl bg-gold px-4 text-sm font-semibold text-ink">
                {t("Haan, on karo", "Yes, turn on", "हाँ, ऑन करो")}
              </button>
            )}
            <button type="button" onClick={() => setNo("1")} className="min-h-10 rounded-xl bg-white/10 px-4 text-sm font-semibold">
              {t("Abhi nahi", "Not now", "अभी नहीं")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
