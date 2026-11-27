import type { Metadata } from "next";
import { L } from "@/components/lang";
import SeriesCard from "@/components/SeriesCard";
import { getSeriesList } from "@/lib/store";

export const metadata: Metadata = {
  title: "Series",
  description: "History, space, science and inventions told episode by episode as funny group chats.",
  alternates: { canonical: "/series" },
};

// 📺 Saari series: ek topic ke chats, episode by episode
export default async function SeriesPage() {
  const list = await getSeriesList();
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-[max(env(safe-area-inset-top),56px)] pb-10 lg:px-10 lg:py-10">
      <header>
        <h1 className="font-display text-[28px] leading-none font-extrabold lg:text-5xl">📺 <L hi="Series" en="Series" /></h1>
        <p className="mt-2 text-[#e7d8c6]">
          <L hi="Ek topic, kai episode. Shuru se aakhir tak, saal ke hisaab se." en="One topic, many episodes. Start to finish, in order of time." hd="एक टॉपिक, कई एपिसोड। शुरू से आख़िर तक, साल के हिसाब से।" />
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s.id}>
            <SeriesCard s={s} />
          </li>
        ))}
      </ul>
    </main>
  );
}
