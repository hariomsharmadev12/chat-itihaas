"use client";

import { useState } from "react";
import type { Chat } from "@/lib/chats";
import { useT } from "./lang";
import { canMakeVideo, makeChatVideo } from "./videoExport";

// 🎬 "Video banao": chat ka Reels/Shorts wala video, phir share ya download
export default function VideoButton({ chat, className = "", onStart }: { chat: Chat; className?: string; onStart?: () => void }) {
  const t = useT();
  const [state, setState] = useState<{ p: number; file?: File; error?: string } | null>(null);

  async function go() {
    onStart?.();
    if (!canMakeVideo()) {
      setState({ p: 0, error: t("Is browser mein video nahi ban sakta. Chrome try karo.", "Your browser can't make videos. Try Chrome.", "इस ब्राउज़र में वीडियो नहीं बन सकता। Chrome आज़माओ।") });
      return;
    }
    setState({ p: 0 });
    try {
      const site = location.host;
      const { blob, ext } = await makeChatVideo(chat, site, (p) => setState({ p }));
      setState({ p: 1, file: new File([blob], `${chat.slug}.${ext}`, { type: blob.type }) });
    } catch {
      setState({ p: 0, error: t("Video nahi bana, dobara try karo", "Couldn't make the video, try again", "वीडियो नहीं बना, फिर कोशिश करो") });
    }
  }

  async function share(file: File) {
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: chat.group });
        return;
      }
    } catch {
      // share band kiya, download karo
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  }

  return (
    <>
      <button type="button" onClick={go} className={className}>
        🎬 {t("Video banao (Reels / Shorts)", "Make video (Reels / Shorts)", "वीडियो बनाओ (Reels / Shorts)")}
      </button>
      {state && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm" onClick={() => state.file || state.error ? setState(null) : null}>
          <div role="dialog" aria-label="Video" onClick={(e) => e.stopPropagation()} className="pop-in w-full max-w-sm rounded-3xl bg-ink p-6 text-center text-white ring-1 ring-white/10">
            <p className="text-5xl">{state.error ? "😕" : state.file ? "🎉" : "🎬"}</p>
            <h2 className="mt-2 font-display text-xl font-bold">
              {state.error ?? (state.file ? t("Video ready hai!", "Your video is ready!", "वीडियो तैयार है!") : t("Video ban raha hai…", "Making your video…", "वीडियो बन रहा है…"))}
            </h2>
            {!state.file && !state.error && (
              <>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-gold transition-[width]" style={{ width: `${Math.round(state.p * 100)}%` }} />
                </div>
                <p className="mt-2 text-sm text-dusk">
                  {Math.round(state.p * 100)}% · {t("chat chal raha hai, tab band mat karna", "the chat is playing, keep this tab open", "चैट चल रही है, टैब बंद मत करना")}
                </p>
              </>
            )}
            {state.file && (
              <div className="mt-4 flex flex-col gap-2">
                <button type="button" onClick={() => share(state.file!)} className="min-h-12 rounded-2xl bg-saffron font-semibold text-ink">
                  📤 {t("Share / Download", "Share / Download", "शेयर / डाउनलोड")}
                </button>
                <p className="text-xs text-dusk">{t("Insta Reels, YouTube Shorts ya WhatsApp Status pe daalo 🔥", "Post it on Insta Reels, YouTube Shorts or WhatsApp Status 🔥", "Insta Reels, YouTube Shorts या WhatsApp Status पर डालो 🔥")}</p>
              </div>
            )}
            {(state.file || state.error) && (
              <button type="button" onClick={() => setState(null)} className="mt-3 min-h-11 w-full rounded-2xl bg-white/10 font-semibold">
                {t("Band karo", "Close", "बंद करो")}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
