"use client";

// 🔔 Naya like / follow / comment / tag aaya? Profile tab pe laal dot.
import { useEffect, useState } from "react";
import { apiActivity } from "./api";
import { ME_KEY, useLocal, writeLocal } from "./local";

export const ACT_SEEN_KEY = "ci:act_seen";

export function useActivityDot() {
  const [me] = useLocal(ME_KEY);
  const [seen] = useLocal(ACT_SEEN_KEY);
  const [latest, setLatest] = useState<string | null>(null);
  useEffect(() => {
    if (!me) return;
    let live = true;
    const check = () => apiActivity().catch(() => ({ at: null })).then((r) => live && setLatest(r.at));
    check();
    const iv = setInterval(check, 120_000); // har 2 minute
    return () => {
      live = false;
      clearInterval(iv);
    };
  }, [me]);
  return Boolean(me && latest && (!seen || Date.parse(latest) > Date.parse(seen)));
}

export function markActivitySeen() {
  writeLocal(ACT_SEEN_KEY, new Date().toISOString());
}
