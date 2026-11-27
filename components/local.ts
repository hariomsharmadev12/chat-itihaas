"use client";

// Browser mein yaad rakhne wali choti cheezein (liked, saved, speed).
// useSyncExternalStore se har component ek saath update hota hai.
import { useCallback, useSyncExternalStore } from "react";

const EVENT = "ci:local";

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function writeLocal(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // private mode, koi baat nahi
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useLocal(key: string, fallback = "") {
  const value = useSyncExternalStore(subscribe, () => read(key) || fallback, () => fallback);
  const set = useCallback((v: string) => writeLocal(key, v), [key]);
  return [value, set] as const;
}

// Comma wali list (slugs): has + toggle
export function useLocalSet(key: string) {
  const [raw, set] = useLocal(key);
  const list = raw ? raw.split(",") : [];
  const has = (slug: string) => list.includes(slug);
  const toggle = (slug: string, on?: boolean) => {
    const now = read(key).split(",").filter(Boolean);
    const want = on ?? !now.includes(slug);
    const next = want ? [...now.filter((s) => s !== slug), slug].slice(-500) : now.filter((s) => s !== slug);
    set(next.join(","));
    return want;
  };
  return { list, has, toggle };
}

export const LIKED_KEY = "ci:liked";
export const SAVED_KEY = "ci:saved";
export const SPEED_KEY = "ci:speed";
export const ME_KEY = "ci:me";
export const FOLLOWING_KEY = "ci:following";
