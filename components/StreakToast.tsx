"use client";

import { useEffect, useState } from "react";
import { useT } from "./lang";
import { STREAK_EVENT } from "./streak";

// Din ka pehla chat padhte hi: "🔥 3 din ki streak!"
export default function StreakToast() {
  const [n, setN] = useState(0);
  const t = useT();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setN((e as CustomEvent<number>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setN(0), 3500);
    };
    window.addEventListener(STREAK_EVENT, on);
    return () => {
      window.removeEventListener(STREAK_EVENT, on);
      clearTimeout(timer);
    };
  }, []);
  if (!n) return null;
  return (
    <div role="status" className="pop-in fixed top-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-gradient-to-r from-[#ff8a00] to-[#e52e71] px-5 py-3 font-semibold text-white shadow-2xl">
      <span className="text-3xl">🔥</span>
      <span>
        <span className="block font-display text-lg leading-tight">
          {n === 1 ? t("Streak shuru!", "Streak started!", "स्ट्रीक शुरू!") : t(`${n} din ki streak!`, `${n}-day streak!`, `${n} दिन की स्ट्रीक!`)}
        </span>
        <span className="text-sm text-white/85">{t("Kal bhi aana, toot na jaaye 😤", "Come back tomorrow to keep it 😤", "कल भी आना, टूटे नहीं 😤")}</span>
      </span>
    </div>
  );
}
