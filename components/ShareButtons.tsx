"use client";

import { useState } from "react";
import { useT } from "./lang";

// Phone pe system ka share menu khulta hai (WhatsApp, Insta, sab).
// Desktop pe link copy ho jaata hai.
export default function ShareButtons({ title, text, path }: { title: string; text: string; path: string }) {
  const [msg, setMsg] = useState("");
  const t = useT();

  function url() {
    return new URL(path, window.location.origin).toString();
  }

  async function share() {
    const shareData = { title, text, url: url() };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${shareData.url}`);
      setMsg(t("Link copy ho gaya ✅", "Link copied ✅", "लिंक कॉपी हो गया ✅"));
    } catch {
      // user ne share band kar diya, koi baat nahi
    }
    setTimeout(() => setMsg(""), 2500);
  }

  function whatsapp() {
    const body = encodeURIComponent(`${text} 😂\n${url()}`);
    window.open(`https://wa.me/?text=${body}`, "_blank", "noopener");
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={share}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-ink font-semibold text-white active:scale-[0.98]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
          </svg>
          {t("Share karo", "Share", "शेयर करो")}
        </button>
        <button
          type="button"
          onClick={whatsapp}
          className="min-h-12 rounded-2xl border-2 border-line bg-white px-4 font-semibold text-ink active:scale-[0.98]"
        >
          WhatsApp
        </button>
      </div>
      <p role="status" className="h-4 text-center text-xs text-muted">
        {msg}
      </p>
    </div>
  );
}
