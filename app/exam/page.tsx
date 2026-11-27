import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/lang";
import { getExamData } from "@/lib/store";
import { BOARDS } from "@/lib/syllabus";

export const metadata: Metadata = {
  title: "Exam mode: Class 10 and UPSC as funny chats",
  description: "Class 10 science and history plus UPSC topics turned into funny group chats, each with a one-line revision point.",
  alternates: { canonical: "/exam" },
};

// 📖 Exam mode: Class 10 aur UPSC ke topics, funny chats mein. Padhai bhi, mazaa bhi.
export default async function ExamPage() {
  const topics = await getExamData();
  const ready = topics.filter((t) => t.chat).length;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-7 px-4 pt-[max(env(safe-area-inset-top),56px)] pb-10 lg:px-10 lg:py-10">
      <header className="relative overflow-hidden rounded-3xl border border-[#6ea2ff]/30 bg-gradient-to-br from-[#16264a]/90 to-night/90 p-6 backdrop-blur">
        <span aria-hidden className="bob absolute -top-2 right-4 text-7xl opacity-80">
          📖
        </span>
        <p className="text-xs font-bold tracking-widest text-[#8fb6ff] uppercase"><L hi="Exam mode" en="Exam mode" /></p>
        <h1 className="mt-2 max-w-[80%] font-display text-3xl leading-tight font-extrabold lg:text-4xl">
          <L hi="Padhai, par group chat mein 😎" en="Study, but as a group chat 😎" hd="पढ़ाई, पर ग्रुप चैट में 😎" />
        </h1>
        <p className="mt-2 text-white/75">
          <L
            hi="Class 10 aur UPSC ke topics, funny chats mein. Har chat ke end mein ek line ka revision point."
            en="Class 10 and UPSC topics as funny chats. Every chat ends with a one-line revision point."
            hd="क्लास 10 और UPSC के टॉपिक, मज़ेदार चैट में। हर चैट के आख़िर में एक लाइन का रिवीज़न पॉइंट।"
          />
        </p>
        <p className="mt-3 text-sm text-dusk">
          {ready}/{topics.length} <L hi="topics ready · roz naye aate hain" en="topics ready · new ones daily" hd="टॉपिक तैयार · रोज़ नए आते हैं" />
        </p>
      </header>

      {BOARDS.map((board) => {
        const list = topics.filter((t) => t.board === board);
        const subjects = [...new Set(list.map((t) => t.subject))];
        const any = list.some((t) => t.chat);
        return (
          <section key={board} id={board.replace(/\s/g, "-")} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="font-display text-2xl font-bold">{board === "UPSC" ? "🏛️ UPSC" : <>🎒 <L hi="Class 10" en="Class 10" /></>}</h2>
              {any && (
                <Link href={`/swipe?exam=${encodeURIComponent(board)}`} className="flex min-h-11 items-center rounded-xl bg-saffron px-4 font-semibold text-ink">
                  ▶ <L hi="Revision Reels" en="Revision Reels" hd="रिवीज़न रील्स" />
                </Link>
              )}
            </div>
            {subjects.map((sub) => (
              <div key={sub} className="rounded-3xl bg-night/75 p-4 ring-1 ring-white/10 backdrop-blur">
                <h3 className="mb-2 text-sm font-bold tracking-wide text-gold uppercase"><L hi={sub} en={sub} /></h3>
                <ul className="flex flex-col">
                  {list
                    .filter((t) => t.subject === sub)
                    .map((t) =>
                      t.chat ? (
                        <li key={t.id}>
                          <Link href={`/chat/${t.chat.slug}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/5">
                            <span aria-hidden>✅</span>
                            <span className="min-w-0 flex-1 truncate font-medium"><L hi={t.title} en={t.title} /></span>
                            <span className="shrink-0 text-sm font-semibold text-gold">
                              <L hi="Padho →" en="Read →" hd="पढ़ो →" />
                            </span>
                          </Link>
                        </li>
                      ) : (
                        <li key={t.id} className="flex items-center gap-3 px-2 py-2.5 text-white/50">
                          <span aria-hidden>⏳</span>
                          <span className="min-w-0 flex-1 truncate"><L hi={t.title} en={t.title} /></span>
                          <span className="shrink-0 text-xs">
                            <L hi="jaldi aa raha" en="coming soon" hd="जल्द आ रहा" />
                          </span>
                        </li>
                      ),
                    )}
                </ul>
              </div>
            ))}
          </section>
        );
      })}
    </main>
  );
}
