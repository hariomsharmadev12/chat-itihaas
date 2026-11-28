"use client";

import { useRouter } from "next/navigation";
import { NamePicker } from "./ChatEditor";
import { L } from "./lang";
import { RestoreForm } from "./Recovery";
import { openTour } from "./Welcome";

// Profile tab, jab abhi @naam nahi bana
export default function ProfileOnboard() {
  const router = useRouter();
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),40px)] pb-10 lg:pt-20">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] p-[3px]">
          <span className="flex h-full w-full items-center justify-center rounded-full bg-night text-4xl">👤</span>
        </span>
        <h1 className="font-display text-3xl font-extrabold">
          <L hi="Apna profile banao" en="Create your profile" />
        </h1>
        <p className="text-white/70">
          <L hi="Chats post karo, followers banao, challenge jeeto 👑. Login nahi chahiye, bas ek @naam." en="Post chats, gain followers, win challenges 👑. No login needed, just a @name." />
        </p>
      </div>
      <NamePicker onDone={() => router.refresh()} />
      <RestoreForm />
      <button type="button" onClick={openTour} className="mx-auto text-sm text-dusk underline-offset-4 hover:text-white hover:underline">
        ❓ <L hi="App kaise chalaye? Tour dekho" en="How to use the app? Take the tour" hd="ऐप कैसे चलाएँ? टूर देखो" />
      </button>
    </main>
  );
}
