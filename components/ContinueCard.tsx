"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { L } from "./lang";

// "Jahan chhoda tha": ChatPlayer browser mein yaad rakhta hai ki aakhri chat kahan tak padha.
export const LAST_KEY = "ci:last";
type Last = { slug: string; group: string; shown: number; total: number };

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
function read() {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

export default function ContinueCard() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  let last: Last | null = null;
  try {
    last = raw ? (JSON.parse(raw) as Last) : null;
  } catch {
    last = null;
  }

  if (!last) {
    return (
      <div className="rounded-3xl border border-gold/30 bg-night/80 bg-gradient-to-br from-gold/12 to-white/[0.03] backdrop-blur-md p-5">
        <p className="font-display text-lg font-bold">
          <L hi="Abhi koi chat shuru nahi kiya" en="You haven't started a chat yet" />
        </p>
        <p className="mt-1 text-sm text-dusk">
          <L hi="Koi bhi chat kholo, hum yaad rakhenge tum kahan tak pahunche 📖" en="Open any chat and we'll remember where you stopped 📖" />
        </p>
      </div>
    );
  }

  const pct = Math.min(100, Math.round((last.shown / Math.max(last.total, 1)) * 100));
  const done = pct >= 100;

  return (
    <Link
      href={`/chat/${last.slug}`}
      className="group flex items-center gap-4 rounded-3xl border border-gold/30 bg-night/80 bg-gradient-to-br from-gold/12 to-white/[0.03] backdrop-blur-md p-4 transition hover:border-gold/70"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-lg leading-tight font-bold">{last.group}</span>
        <span className="text-sm text-dusk">{done ? <L hi="Poora padh liya ✅ Dobara padho?" en="Finished ✅ Read again?" /> : <L hi="Wahin se aage padho" en="Continue where you left off" />}</span>
        <span className="mt-2.5 block h-2 rounded-full bg-white/10">
          <span className="block h-2 rounded-full bg-gradient-to-r from-[#ffd36d] to-[#f2a52a]" style={{ width: `${pct}%` }} />
        </span>
        <span className="mt-1 block text-xs text-dusk">
          {last.shown}/{last.total} <L hi="messages" en="messages" />
        </span>
      </span>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold text-gold transition group-hover:bg-gold group-hover:text-night">
        →
      </span>
    </Link>
  );
}
