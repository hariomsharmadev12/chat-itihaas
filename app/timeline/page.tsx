import type { Metadata } from "next";
import { L } from "@/components/lang";
import Timeline from "@/components/Timeline";
import { getTimeline } from "@/lib/store";

export const metadata: Metadata = {
  title: "Timeline",
  description: "From BC to today: every history and science chat in order of time, on one timeline.",
  alternates: { canonical: "/timeline" },
};

// 🕰️ Saare Facts chats saal ke hisaab se: purane se naye
export default async function TimelinePage() {
  const items = await getTimeline();
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-[max(env(safe-area-inset-top),56px)] pb-10 lg:px-10 lg:py-10">
      <header>
        <h1 className="font-display text-[28px] leading-none font-extrabold lg:text-5xl">🕰️ <L hi="Timeline" en="Timeline" /></h1>
        <p className="mt-2 text-[#e7d8c6]">
          <L
            hi={`Itihaas shuru se aaj tak, ek line pe. ${items.length} chats, scroll karte jao aur waqt aage badhta jaayega.`}
            en={`History from the start to today, on one line. ${items.length} chats: scroll and time moves forward.`}
            hd={`इतिहास शुरू से आज तक, एक लाइन पर। ${items.length} चैट, स्क्रॉल करते जाओ और समय आगे बढ़ता जाएगा।`}
          />
        </p>
      </header>
      <Timeline items={items} />
    </main>
  );
}
