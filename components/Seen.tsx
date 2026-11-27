"use client";

import { useSyncExternalStore } from "react";
import { L } from "./lang";
import { recordRead } from "./streak";

// Kaunse chats user padh chuka hai: sirf is browser mein yaad rehta hai (localStorage)
export const SEEN_KEY = "ci:seen";

function read() {
  try {
    return localStorage.getItem(SEEN_KEY) ?? "";
  } catch {
    return "";
  }
}

export function markSeen(slug: string) {
  recordRead(); // 🔥 aaj ki streak
  try {
    const list = read().split(",").filter(Boolean);
    if (list.includes(slug)) return;
    // Sirf aakhri 300 yaad rakho, storage na bhare
    localStorage.setItem(SEEN_KEY, [...list, slug].slice(-300).join(","));
  } catch {
    // private mode mein storage nahi chalta, koi baat nahi
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

// Naye chat card pe: "NEW" (dhadakta hua) ya "✓ Padh liya"
export function SeenBadge({ slug }: { slug: string }) {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const seen = raw.split(",").includes(slug);

  return seen ? (
    <span className="rounded-full bg-night/80 px-2 py-0.5 text-[11px] font-bold text-[#7ee2a0] ring-1 ring-[#7ee2a0]/40">
      ✓ <L hi="Padh liya" en="Read" />
    </span>
  ) : (
    <span className="relative flex items-center gap-1 rounded-full bg-[#ff5a4a] px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
      </span>
      <L hi="NEW" en="NEW" />
    </span>
  );
}
