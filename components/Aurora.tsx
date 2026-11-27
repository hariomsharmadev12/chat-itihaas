"use client";

import { useEffect, useRef } from "react";

// Poori site ke peeche chalta hua "raat ka aasmaan":
// timtimate taare, chaand, toot-te taare, udti kandil (lanterns), badal, panchhi, aur neeche mehlon ki silhouette.
// Scroll karne pe har layer alag speed se hilti hai (parallax), isliye page gehra lagta hai.

// Har baar same "random" values (server aur browser dono pe same, warna hydration error)
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r = rng(1729);
const STARS = Array.from({ length: 80 }, () => ({
  x: r() * 100,
  y: r() * 140,
  s: 1 + r() * 2,
  d: r() * 4,
  t: 2 + r() * 3,
}));
const LANTERNS = Array.from({ length: 12 }, (_, i) => ({
  x: 4 + ((i * 8.3 + r() * 6) % 92),
  scale: 0.6 + r() * 0.8,
  dur: 22 + r() * 22,
  delay: -r() * 40,
  sway: 3 + r() * 3,
}));
const CLOUDS = [
  { top: 12, w: 420, dur: 95, delay: -20, o: 0.07 },
  { top: 38, w: 560, dur: 130, delay: -80, o: 0.05 },
  { top: 64, w: 380, dur: 110, delay: -50, o: 0.06 },
];
const SHOOTING = [
  { top: 8, left: 10, dur: 9, delay: 2 },
  { top: 22, left: 45, dur: 14, delay: 7 },
  { top: 4, left: 62, dur: 19, delay: 12 },
];

export default function Aurora() {
  const ref = useRef<HTMLDivElement>(null);

  // Parallax: scroll ki value CSS variable --sy mein daal do (rAF se, taaki smooth rahe)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ref.current?.style.setProperty("--sy", String(window.scrollY)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night">
      {/* Aasmaan ka rang: upar gehra jamuni, neeche kesariya roshni */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#1c1028_0%,#140c1a_45%,#2a1220_80%,#4a1a1e_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[45vh] bg-[radial-gradient(ellipse_at_50%_100%,rgb(255_138_61/0.35),transparent_70%)]" />

      {/* Taare (sabse dheere hilte hain) */}
      <div className="parallax absolute inset-x-0 top-0 h-[140vh]" style={{ "--speed": "-0.04" } as React.CSSProperties}>
        {STARS.map((s, i) => (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-white"
            style={{
              left: `${s.x}%`,
              top: `${s.y / 1.4}%`,
              width: s.s,
              height: s.s,
              opacity: 0.4 + s.s / 5,
              animationDelay: `${s.d}s`,
              animationDuration: `${s.t}s`,
            }}
          />
        ))}
      </div>

      {/* Chaand */}
      <div className="parallax absolute top-[7%] right-[6%] opacity-50" style={{ "--speed": "-0.08" } as React.CSSProperties}>
        <div className="bob-slow relative h-20 w-20 rounded-full bg-[#fff1cf] shadow-[0_0_60px_20px_rgb(255_221_150/0.25)] lg:h-24 lg:w-24">
          <div className="absolute top-[-8%] left-[28%] h-full w-full rounded-full bg-[#1c1028]" />
        </div>
      </div>

      {/* Toot-te taare */}
      {SHOOTING.map((s, i) => (
        <div key={i} className="absolute rotate-[25deg]" style={{ top: `${s.top}%`, left: `${s.left}%` }}>
          <span
            className="shooting-star block h-[2px] w-40 rounded-full bg-gradient-to-r from-transparent via-white/60 to-white"
            style={{ animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` }}
          />
        </div>
      ))}

      {/* Badal */}
      {CLOUDS.map((c, i) => (
        <div
          key={i}
          className="cloud-drift absolute h-16 rounded-full bg-[#ffd9a8] blur-2xl"
          style={{ top: `${c.top}%`, width: c.w, opacity: c.o, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}
        />
      ))}

      {/* Panchhiyon ka jhund, kabhi-kabhi guzarta hai */}
      <div className="flock absolute top-[18%]">
        <svg width="120" height="40" viewBox="0 0 120 40" fill="none" stroke="#3a1820" strokeWidth="2.4" strokeLinecap="round">
          <path className="bird" d="M10 20q7-7 14 0q7-7 14 0" />
          <path className="bird" style={{ animationDelay: ".2s" }} d="M48 8q6-6 12 0q6-6 12 0" />
          <path className="bird" style={{ animationDelay: ".4s" }} d="M70 28q5-5 10 0q5-5 10 0" />
          <path className="bird" style={{ animationDelay: ".1s" }} d="M95 14q4-4 8 0q4-4 8 0" />
        </svg>
      </div>

      {/* Mehlon ki silhouette (neeche) */}
      <svg className="absolute inset-x-0 bottom-0 h-[22vh] min-h-32 w-full" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice">
        <path
          fill="#1a0d14"
          d="M0 220V150h40v-20h12v20h30v-46c0-24 40-24 40 0v46h24V96l14-24 14 24v54h30v-30h50V96c0-36 66-36 66 0v24h22v-16l10-16 10 16v16h34V130c0-18 30-18 30 0v20h40v-70c0-30 30-50 40-66 10 16 40 36 40 66v70h36v-26h14v-12h10v12h14v26h40V112c0-26 44-26 44 0v38h28V98l12-20 12 20v52h44v-34h60v-26c0-40 80-40 80 0v26h24v-12l9-14 9 14v12h30v34h40V124c0-16 26-16 26 0v26h38V90c0-28 24-44 32-58 8 14 32 30 32 58v60h40v-30h46v30h40V200z"
        />
        <g className="twinkle" fill="#ffb35a" opacity=".55">
          <rect x="96" y="118" width="5" height="9" rx="2.5" />
          <rect x="356" y="104" width="5" height="9" rx="2.5" />
          <rect x="560" y="120" width="5" height="9" rx="2.5" />
          <rect x="890" y="110" width="5" height="9" rx="2.5" />
          <rect x="1210" y="112" width="5" height="9" rx="2.5" />
        </g>
      </svg>

      {/* Udti kandil (sabse aage, sabse tez parallax) */}
      <div className="parallax absolute inset-0" style={{ "--speed": "-0.12" } as React.CSSProperties}>
        {LANTERNS.map((l, i) => (
          <div
            key={i}
            className="lantern-rise absolute top-full"
            style={{ left: `${l.x}%`, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` }}
          >
            <div className="lantern-sway" style={{ animationDuration: `${l.sway}s`, scale: String(l.scale) }}>
              <div className="relative h-7 w-5 rounded-t-[40%] rounded-b-md bg-gradient-to-b from-[#ffe08a] via-[#ffb347] to-[#e8622a] shadow-[0_0_24px_8px_rgb(255_160_60/0.45)]">
                <span className="absolute -top-1 left-1/2 h-1.5 w-3 -translate-x-1/2 rounded-sm bg-[#8a3a1a]" />
                <span className="absolute bottom-1 left-1/2 h-2 w-1.5 -translate-x-1/2 rounded-full bg-[#fff6c8]" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Halka andhera taaki upar ka text aaram se padha jaaye */}
      <div className="absolute inset-0 bg-night/25" />
    </div>
  );
}
