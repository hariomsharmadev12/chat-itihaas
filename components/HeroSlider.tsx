"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { pick, useLang } from "./lang";

const AUTO_MS = 6000;

// Home ka sliding hero: har 6 second mein apne aap agli slide (hamesha).
// Phone pe swipe, laptop pe tir (← →) ya dots. Mouse upar ho toh rukta hai, ⏸ se band bhi kar sakte ho.
export default function HeroSlider({ slides, labels }: { slides: ReactNode[]; labels: { hi: string; en: string; hd?: string }[] }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false); // user ne ⏸ dabaya
  const [reduce, setReduce] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const lang = useLang();
  const n = slides.length;
  const hold = hover || stopped;
  const go = (k: number) => setI(((k % n) + n) % n);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    mq.addEventListener("change", sync);
    const t = setTimeout(sync, 0);
    return () => {
      clearTimeout(t);
      mq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => setI((k) => (k + 1) % n), AUTO_MS);
    return () => clearTimeout(t);
  }, [i, hold, reduce, n]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={pick(lang, "Chat Itihaas ki khaas baatein", "Chat Itihaas highlights", "चैट इतिहास की ख़ास बातें")}
      className="relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
    >
      <div
        className="touch-pan-y overflow-hidden"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const s = start.current;
          start.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? i + 1 : i - 1);
        }}
        onPointerCancel={() => (start.current = null)}
      >
        <div className={`flex ${reduce ? "" : "transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"}`} style={{ transform: `translateX(-${i * 100}%)` }}>
          {slides.map((s, k) => (
            <div
              key={k}
              role="group"
              aria-roledescription="slide"
              aria-label={`${k + 1} / ${n}: ${pick(lang, labels[k].hi, labels[k].en, labels[k].hd)}`}
              aria-hidden={k !== i}
              inert={k !== i}
              className={`flex w-full shrink-0 ${reduce ? "" : "transition-opacity duration-700"} ${k === i ? "opacity-100" : "opacity-0"}`}
            >
              {s}
            </div>
          ))}
        </div>
      </div>

      {/* Tir (sirf laptop) */}
      <button
        type="button"
        onClick={() => go(i - 1)}
        aria-label={pick(lang, "Pichhli slide", "Previous slide", "पिछली स्लाइड")}
        className="absolute top-1/2 left-2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-night/60 text-xl text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-night/90 lg:flex"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={() => go(i + 1)}
        aria-label={pick(lang, "Agli slide", "Next slide", "अगली स्लाइड")}
        className="absolute top-1/2 right-2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-night/60 text-xl text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-night/90 lg:flex"
      >
        ›
      </button>

      {/* Dots: chalti hui patti batati hai agli slide kab aayegi */}
      <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 lg:bottom-5">
        <button
          type="button"
          onClick={() => setStopped((v) => !v)}
          aria-label={stopped ? pick(lang, "Slides chalao", "Play slides", "स्लाइड चलाओ") : pick(lang, "Slides roko", "Pause slides", "स्लाइड रोको")}
          className="mr-1 flex h-7 w-7 items-center justify-center rounded-full bg-night/60 text-[10px] text-white ring-1 ring-white/15"
        >
          {stopped ? "▶" : "❚❚"}
        </button>
        {slides.map((_, k) => (
          <button
            key={k}
            type="button"
            onClick={() => go(k)}
            aria-label={`${k + 1}: ${pick(lang, labels[k].hi, labels[k].en, labels[k].hd)}`}
            aria-current={k === i}
            className={`relative h-2 overflow-hidden rounded-full transition-all ${k === i ? "w-10 bg-white/25" : "w-2 bg-white/40 hover:bg-white/70"}`}
          >
            {k === i && (
              <span
                key={`${i}-${hold}`}
                className={`absolute inset-y-0 left-0 rounded-full bg-gold ${hold ? "w-full" : "slide-progress"}`}
                style={{ animationDuration: `${AUTO_MS}ms` }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
