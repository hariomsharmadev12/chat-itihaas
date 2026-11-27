import Link from "next/link";
import type { ReactNode } from "react";
import { localize, type Chat } from "@/lib/chats";
import { Cat, D, Era, L } from "./lang";
import { LiveCard, LiveFact } from "./LiveChat";
import ShareFact from "./ShareFact";
import Tilt from "./Tilt";

// Home slider ki slides. Har slide: left mein text + button, right mein ek chhota sa "app ka nazara".

function Shell({ badge, children, visual }: { badge: ReactNode; children: ReactNode; visual: ReactNode }) {
  return (
    <div className="flex w-full flex-col justify-center gap-5 px-4 pt-[max(env(safe-area-inset-top),48px)] pb-11 lg:min-h-[440px] lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-16 lg:py-12">
      <div className="flex max-w-[560px] flex-col gap-3 pt-8 lg:gap-4 lg:pt-0">
        <p className="flex items-center gap-2 text-xs font-semibold text-[#f3e3cc] lg:text-sm">{badge}</p>
        {children}
      </div>
      <div className="hidden w-full sm:block lg:w-[340px] lg:shrink-0">{visual}</div>
    </div>
  );
}

const pill = "rounded-full bg-gold/20 px-2 py-0.5 text-[10px] lg:px-2.5 lg:py-1 lg:text-xs font-bold tracking-widest text-gold uppercase";
const primary =
  "flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-[#ffd36d] to-[#f2a52a] px-4 py-2 text-[15px] font-semibold lg:min-h-13 lg:gap-2.5 lg:rounded-2xl lg:px-6 lg:py-3 lg:text-base text-[#2a1606] shadow-[0_0_0_4px_rgb(242_181_68/0.15),0_8px_24px_rgb(242_150_40/0.35)] lg:shadow-[0_0_0_6px_rgb(242_181_68/0.15),0_10px_30px_rgb(242_150_40/0.4)] transition hover:-translate-y-0.5";
const title = "font-display text-[28px] leading-[1.05] font-extrabold sm:text-[40px] lg:text-[50px]";
const sub = "text-[14px] leading-relaxed text-[#e7d8c6] lg:text-[16.5px]";

export function FactSlide({ chat, today }: { chat: Chat; today: string }) {
  const en = localize(chat);
  return (
    <Shell
      badge={
        <>
          <span className={pill}>
            📜 <L hi="Aaj ka Asli Fact" en="Today's real fact" hd="आज का असली तथ्य" />
          </span>
          <D s={today} />
        </>
      }
      visual={
        <div className="bob-slow">
          <Tilt max={10} className="rounded-[22px] lg:rotate-[1.5deg]">
            <Link href={`/chat/${chat.slug}`} aria-label={chat.group} className="block">
              <LiveCard chat={chat} />
            </Link>
          </Tilt>
        </div>
      }
    >
      <figure className="relative rounded-2xl border border-gold/40 bg-night/60 p-4 shadow-[0_0_40px_rgb(242_150_40/0.18)] backdrop-blur-md lg:p-6">
        <span aria-hidden className="absolute -top-5 left-3 font-serif text-5xl leading-none lg:-top-6 lg:left-4 lg:text-7xl text-gold/70">
          “
        </span>
        <blockquote className="font-serif text-[18px] leading-snug text-[#fbeedd] sm:text-[24px] lg:text-[28px]">
          <LiveFact chat={chat} />
        </blockquote>
        <figcaption className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dusk">
          <span>
            <Era e={chat.era} /> · <Cat c={chat.category} />
          </span>
          {chat.fact.url && (
            <a href={chat.fact.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
              <L hi="Source" en="Source" />: {chat.fact.source}
            </a>
          )}
        </figcaption>
      </figure>
      <div className="flex flex-wrap gap-2 lg:gap-3">
        <Link href={`/chat/${chat.slug}`} className={primary}>
          <L hi="Iska funny chat padho 😂" en="Read the funny chat 😂" hd="इसकी मज़ेदार चैट पढ़ो 😂" />
        </Link>
        <ShareFact text={chat.fact.text} textEn={en.fact.text} path={`/chat/${chat.slug}`} />
      </div>
    </Shell>
  );
}

function Feature({
  badge,
  heading,
  text,
  cta,
  href,
  visual,
  extra,
}: {
  badge: ReactNode;
  heading: ReactNode;
  text: ReactNode;
  cta: ReactNode;
  href: string;
  visual: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <Shell badge={<span className={pill}>{badge}</span>} visual={<div className="bob-slow">{visual}</div>}>
      <h2 className={title}>{heading}</h2>
      <p className={sub}>{text}</p>
      {extra}
      <div className="mt-1 flex flex-wrap gap-2 lg:gap-3">
        <Link href={href} className={primary}>
          {cta}
        </Link>
      </div>
    </Shell>
  );
}

const grad = (s: ReactNode) => <span className="bg-gradient-to-r from-[#ffd77a] to-[#ff9a3c] bg-clip-text text-transparent">{s}</span>;

// Chhote "mockups" (asli app jaise dikhte hain)
function Bubble({ who, color, children, right }: { who: string; color: string; children: ReactNode; right?: boolean }) {
  return (
    <span className={`block max-w-[85%] rounded-2xl bg-white px-3 py-2 text-ink shadow-md ${right ? "self-end rounded-tr-md" : "self-start rounded-tl-md"}`}>
      <span className="block text-[12px] font-semibold" style={{ color }}>
        {who}
      </span>
      <span className="text-[14px] leading-snug">{children}</span>
    </span>
  );
}

function Phone({ children, side }: { children: ReactNode; side?: ReactNode }) {
  return (
    <div className="relative mx-auto w-[260px]">
      <div className="overflow-hidden rounded-[30px] border-[6px] border-[#2a1d2c] bg-chatbg shadow-[0_0_40px_rgb(255_150_40/0.35),0_30px_50px_-20px_rgb(0_0_0/0.8)]">
        <div className="doodle-chat flex h-[300px] flex-col gap-2 p-3">{children}</div>
      </div>
      {side}
    </div>
  );
}

export function IntroSlide() {
  return (
    <Feature
      badge={<>✨ Chat Itihaas</>}
      heading={
        <L
          hi={
            <>
              Itihaas, par {grad("group chat")} mein 😂
            </>
          }
          en={
            <>
              History, as a {grad("group chat")} 😂
            </>
          }
          hd={
            <>
              इतिहास, {grad("ग्रुप चैट")} में 😂
            </>
          }
        />
      }
      text={
        <L
          hi="Newton, Pluto, Taj Mahal... sab ek WhatsApp group mein. Asli kisse, funny roast, aur har chat ke end mein ✅ Asli Fact."
          en="Newton, Pluto, the Taj Mahal... all in one WhatsApp group. Real stories, funny roasts, and a ✅ real fact at the end of every chat."
          hd="न्यूटन, प्लूटो, ताजमहल... सब एक WhatsApp ग्रुप में। असली किस्से, मज़ेदार रोस्ट, और हर चैट के आख़िर में ✅ असली तथ्य।"
        />
      }
      cta={<L hi="Chat padhna shuru karo →" en="Start reading →" hd="पढ़ना शुरू करो →" />}
      href="/facts"
      visual={
        <Phone>
          <span className="self-center rounded-full bg-line px-3 py-0.5 text-[11px] text-[#3a4664]"><L hi="Solar System Official" en="Solar System Official" hd="सौरमंडल ऑफ़िशियल" /> 🪐</span>
          <Bubble who="Sun" color="#B8480A">
            <L hi="Good morning family ☀️ attendance lagao" en="Good morning family ☀️ roll call" />
          </Bubble>
          <Bubble who="Pluto" color="#8B3FA8">
            <L hi="Present sir 🥺" en="Present sir 🥺" />
          </Bubble>
          <Bubble who="IAU (Admin)" color="#C2412D">
            <L hi="2006 se Pluto planet nahi rahega" en="From 2006, Pluto is no longer a planet" />
          </Bubble>
          <span className="self-center rounded-full bg-line px-3 py-0.5 text-[11px] text-[#3a4664]"><L hi="IAU ne Pluto ko hataya" en="IAU removed Pluto" hd="IAU ने प्लूटो को हटाया" /> 💀</span>
        </Phone>
      }
    />
  );
}

export function ReelsSlide() {
  const rail = ["❤️", "💬", "🔁", "📤"];
  return (
    <Feature
      badge={<>📱 <L hi="Reels" en="Reels" hd="रील्स" /></>}
      heading={<L hi={<>Reels jaisa {grad("swipe")} karo</>} en={<>Swipe like {grad("Reels")}</>} hd={<>रील्स जैसा {grad("स्वाइप")} करो</>} />}
      text={
        <L
          hi="Chat khud chalta hai: typing… phir message. Tap = agla message, double tap = ❤️, aur 2x speed ya ⏩ sab ek saath."
          en="Chats play by themselves: typing… then the message. Tap for the next line, double tap to ❤️, 2x speed or ⏩ show all."
        />
      }
      cta={<L hi="Reels dekho ▶" en="Watch Reels ▶" />}
      href="/swipe"
      visual={
        <Phone
          side={
            <span className="absolute top-1/2 -right-8 flex -translate-y-1/2 flex-col gap-3">
              {rail.map((r) => (
                <span key={r} className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-lg shadow-lg ring-1 ring-white/15">
                  {r}
                </span>
              ))}
            </span>
          }
        >
          <span className="h-1 w-2/3 rounded-full bg-gold" />
          <Bubble who="Newton" color="#B8480A">
            <L hi="College band, main ghar ja raha 🍎" en="College is shut, I'm going home 🍎" />
          </Bubble>
          <Bubble who="Rahul" color="#2E7D5B">
            <L hi="Chhutti mein kaun padhta hai 🙄" en="Who studies on holiday 🙄" />
          </Bubble>
          <span className="flex w-fit items-center gap-1 rounded-2xl bg-white px-3 py-2 shadow-md">
            <span className="text-[12px] font-semibold text-[#B8480A]">Newton</span>
            <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
            <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
            <span className="dot h-1.5 w-1.5 rounded-full bg-muted" />
          </span>
          <span className="mt-auto self-center rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-white">2x ⏩</span>
        </Phone>
      }
    />
  );
}

export function CreateSlide() {
  return (
    <Feature
      badge={<>✍️ <L hi="Chat Banao" en="Create" hd="चैट बनाओ" /></>}
      heading={<L hi={<>Apna {grad("chat")} khud banao</>} en={<>Make your own {grad("chat")}</>} hd={<>अपनी {grad("चैट")} ख़ुद बनाओ</>} />}
      text={
        <L
          hi="Characters jodo, messages likho, ya bas scene batao aur jaadu se chat ban jayega. Post dabao, sabki feed mein. Bas gaali nahi 🙏"
          en="Add characters, type messages, or just describe a scene and it writes itself like magic. Hit post and it's in everyone's feed. Just no abuse 🙏"
          hd="किरदार जोड़ो, मैसेज लिखो, या बस सीन बताओ और जादू से चैट बन जाएगी। पोस्ट दबाओ, सबकी फ़ीड में। बस गाली नहीं 🙏"
        />
      }
      cta={<L hi="Chat banao ✍️" en="Create a chat ✍️" />}
      href="/banao"
      visual={
        <div className="mx-auto w-[300px] overflow-hidden rounded-3xl bg-ink shadow-[0_0_40px_rgb(255_150_40/0.35)] ring-1 ring-white/10">
          <div className="doodle-chat flex h-[210px] flex-col gap-2 bg-chatbg p-3">
            <Bubble who="Seb 🍎" color="#2E7D5B">
              <L hi="Bhai Wi-Fi password?" en="Bro, Wi-Fi password?" />
            </Bubble>
            <Bubble who="Newton" color="#B8480A">
              Gravity123
            </Bubble>
            <Bubble who="Router" color="#8B3FA8">
              <L hi="Galat. Main bhi gir gaya 📉" en="Wrong. I fell too 📉" />
            </Bubble>
          </div>
          <div className="flex flex-col gap-2 p-3">
            <span className="flex gap-1.5">
              {["Newton", "Seb", "Router", "📢"].map((c, k) => (
                <span key={c} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${k === 0 ? "bg-white text-ink" : "bg-white/10"}`}>
                  {c}
                </span>
              ))}
            </span>
            <span className="flex items-center gap-2">
              <span className="flex-1 rounded-full bg-white px-3 py-2 text-xs text-muted">
                <L hi="Newton kya bolega?" en="What will Newton say?" />
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-ink">➤</span>
            </span>
          </div>
        </div>
      }
    />
  );
}

export function CommunitySlide() {
  return (
    <Feature
      badge={<>👥 <L hi="Community" en="Community" hd="कम्युनिटी" /></>}
      heading={<L hi={<>Follow, like, {grad("roast")} 💬</>} en={<>Follow, like, {grad("roast")} 💬</>} hd={<>फ़ॉलो, लाइक, {grad("रोस्ट")} 💬</>} />}
      text={
        <L
          hi="Har creator ka Insta jaisa profile. Pasand aaye toh follow karo, comments mein roast karo, ya 🔁 remix bana do."
          en="Every creator gets an Insta-style profile. Follow the ones you like, roast in the comments, or 🔁 remix their chats."
        />
      }
      cta={<L hi="Logon ke chats dekho →" en="See community chats →" />}
      href="/log"
      visual={
        <div className="mx-auto w-[300px] rounded-3xl bg-night/85 p-5 shadow-[0_0_40px_rgb(214_41_118/0.3)] ring-1 ring-white/10 backdrop-blur">
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] p-[3px]">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-night bg-[#c2412d] text-3xl">🦁</span>
            </span>
            <span className="grid flex-1 grid-cols-3 text-center">
              {[
                ["12", <L key="c" hi="chats" en="chats" hd="चैट" />],
                ["1.2k", <L key="f" hi="followers" en="followers" hd="फ़ॉलोअर्स" />],
                ["98", <L key="g" hi="following" en="following" hd="फ़ॉलोइंग" />],
              ].map(([nn, l]) => (
                <span key={String(nn)} className="flex flex-col">
                  <b className="font-display text-lg">{nn}</b>
                  <span className="text-[10px] text-white/60">{l}</span>
                </span>
              ))}
            </span>
          </div>
          <p className="mt-3 font-semibold">@desi_roaster</p>
          <p className="text-sm text-white/70">
            <L hi="Itihaas ka sabse bada roaster 🔥" en="History's biggest roaster 🔥" />
          </p>
          <span className="mt-3 flex gap-2">
            <span className="flex-1 rounded-xl bg-[#4f8cff] py-2 text-center text-sm font-semibold"><L hi="Follow" en="Follow" hd="फ़ॉलो" /></span>
            <span className="flex-1 rounded-xl bg-white/10 py-2 text-center text-sm font-semibold">💬 <L hi="Comments" en="Comments" hd="कमेंट" /></span>
          </span>
        </div>
      }
    />
  );
}

export function ChallengeSlide({ topic, entries }: { topic: ReactNode; entries: number }) {
  return (
    <Feature
      badge={
        <>
          🎯 <L hi="Aaj ka challenge" en="Today's challenge" />
        </>
      }
      heading={<>{topic}</>}
      text={
        <L
          hi={`Is topic pe chat banao. Raat 12 baje tak sabse zyada ❤️ wala kal ka winner 👑 (${entries} entries abhi tak)`}
          en={`Make a chat on this topic. Most ❤️ by midnight becomes tomorrow's winner 👑 (${entries} entries so far)`}
          hd={`इस टॉपिक पर चैट बनाओ। रात 12 बजे तक सबसे ज़्यादा ❤️ वाली कल की विजेता 👑 (अब तक ${entries} एंट्री)`}
        />
      }
      cta={<L hi="Challenge mein ghuso 🎯" en="Join the challenge 🎯" />}
      href="/banao?challenge=1"
      visual={
        <div className="relative mx-auto flex h-[260px] w-[260px] items-center justify-center">
          <span className="spin-ring absolute inset-0 rounded-full border-2 border-dashed border-gold/50" />
          <span className="absolute inset-6 rounded-full bg-[radial-gradient(closest-side,rgb(255_190_90/0.45),transparent)]" />
          <span className="relative text-[110px] drop-shadow-[0_10px_25px_rgb(0_0_0/0.5)]">🏆</span>
          <span className="absolute top-6 right-2 rounded-full bg-ink px-3 py-1 text-sm font-bold ring-1 ring-white/15">❤️ 128</span>
          <span className="absolute bottom-8 left-0 rounded-full bg-ink px-3 py-1 text-sm font-bold ring-1 ring-white/15">👑 <L hi="Winner" en="Winner" hd="विजेता" /></span>
        </div>
      }
    />
  );
}

export function TalkSlide() {
  return (
    <Feature
      badge={<>💬 <L hi="Naya: Baat karo" en="New: Talk to history" hd="नया: बात करो" /></>}
      heading={<L hi={<>Newton se {grad("seedha")} baat 🍎</>} en={<>Text {grad("Newton")} directly 🍎</>} hd={<>न्यूटन से {grad("सीधी")} बात 🍎</>} />}
      text={
        <L
          hi="Einstein, Shah Jahan, Pluto, T-Rex... kisi ko bhi message karo. Jawab funny, par har jawab mein ek asli fact."
          en="Einstein, Shah Jahan, Pluto, a T-Rex... message anyone. Funny replies, and a real fact in every one."
          hd="आइंस्टीन, शाहजहाँ, प्लूटो, टी-रेक्स... किसी को भी मैसेज करो। जवाब मज़ेदार, पर हर जवाब में एक असली तथ्य।"
        />
      }
      cta={<L hi="Baat shuru karo 💬" en="Start chatting 💬" hd="बात शुरू करो 💬" />}
      href="/baat"
      visual={
        <Phone>
          <span className="flex items-center gap-2 self-start rounded-full bg-ink px-2 py-1 text-[11px] font-semibold text-white">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B8480A]">🍎</span> <L hi="Isaac Newton · online" en="Isaac Newton · online" hd="आइज़ैक न्यूटन · ऑनलाइन" />
          </span>
          <Bubble who="You" color="#2E7D5B" right>
            <L hi="Sach mein seb sar pe gira tha?" en="Did an apple really hit your head?" hd="सच में सेब सिर पर गिरा था?" />
          </Bubble>
          <Bubble who="Newton" color="#B8480A">
            <L hi="Sar pe nahi yaar 🙄 Bas girte dekha, aur sawaal aaya: chaand kyun nahi girta?" en="Not on my head 🙄 I just watched it fall and wondered: why doesn't the Moon fall?" hd="सिर पर नहीं यार 🙄 बस गिरते देखा, और सवाल आया: चाँद क्यों नहीं गिरता?" />
          </Bubble>
          <span className="mt-auto flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] text-muted shadow">
            <L hi="Newton se poochho…" en="Ask Newton…" hd="न्यूटन से पूछो…" />
          </span>
        </Phone>
      }
    />
  );
}
