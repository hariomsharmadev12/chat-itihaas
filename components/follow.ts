"use client";

import { useEffect } from "react";
import { apiFollowing } from "./api";
import { FOLLOWING_KEY, ME_KEY, writeLocal } from "./local";

let synced = false;

// Server se "main kaun + kisko follow karta hoon" ek baar laao, browser mein yaad rakho
export function useFollowSync() {
  useEffect(() => {
    if (synced) return;
    synced = true;
    apiFollowing()
      .then((r) => {
        if (r.me) writeLocal(ME_KEY, r.me);
        writeLocal(FOLLOWING_KEY, r.following.join(","));
      })
      .catch(() => {
        synced = false;
      });
  }, []);
}
