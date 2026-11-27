"use client";

// 🔥 Streak: lagatar kitne din chat padha. Sirf is browser mein (localStorage).
import { useSyncExternalStore } from "react";
import { useLocal, writeLocal } from "./local";

export const DAYS_KEY = "ci:days";
export const STREAK_EVENT = "ci:streak";

const dayOf = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

function read() {
  try {
    return (localStorage.getItem(DAYS_KEY) ?? "").split(",").filter(Boolean);
  } catch {
    return [];
  }
}

// Pure logic: aaj (ya kal) se peeche lagatar kitne din
export function streakOf(days: string[], now = new Date()) {
  const set = new Set(days);
  let d = new Date(now);
  if (!set.has(dayOf(d))) d = new Date(d.getTime() - 86_400_000); // aaj abhi nahi padha toh kal tak ki streak
  let n = 0;
  while (set.has(dayOf(d))) {
    n++;
    d = new Date(d.getTime() - 86_400_000);
  }
  return n;
}

// Chat padha: aaj ka din jodo. Aaj pehli baar ho toh 🔥 toast ke liye event.
export function recordRead() {
  const days = read();
  const today = dayOf(new Date());
  if (days.includes(today)) return;
  const next = [...days, today].slice(-400);
  writeLocal(DAYS_KEY, next.join(","));
  window.dispatchEvent(new CustomEvent(STREAK_EVENT, { detail: streakOf(next) }));
}

export function useStreak() {
  const [raw] = useLocal(DAYS_KEY);
  // "aaj" badalta rehta hai, isliye sirf browser mein ginti (server pe 0)
  const today = useSyncExternalStore(
    () => () => {},
    () => dayOf(new Date()),
    () => "",
  );
  if (!today) return { count: 0, readToday: false };
  const days = raw.split(",").filter(Boolean);
  return { count: streakOf(days), readToday: days.includes(today) };
}
