// Ye hamare haath se likhe "seed" chats hain. Ye hamesha site pe rahenge.
// AI factory ke banaye naye chats Supabase (database) mein jaate hain: lib/store.ts dono ko milata hai.
// Baaki 90+ chats lib/moreChats.ts mein hain (compact format).
import { moreChats } from "./moreChats";

export const categories = ["History", "Science", "Space", "Inventions", "Maths", "Sports", "Movies", "Tech"] as const;
export type Category = (typeof categories)[number];

export type Member = {
  name: string;
  color: string; // naam ka rang chat mein
  short: string; // avatar pe 2 akshar
};

export type Line =
  | { kind: "msg"; from: string; text: string }
  | { kind: "system"; text: string } // "X left the group" jaisi line
  | { kind: "typing"; from: string } // "X typing..." wala joke
  | { kind: "time"; text: string }; // "— 1.5 saal baad —"

export type Chat = {
  slug: string;
  group: string; // group ka naam
  hook: string; // preview / share text
  era: string; // "1665", "2006" etc.
  category: Category;
  trending?: boolean;
  cover: string; // card ka rang
  members: Member[];
  lines: Line[];
  fact: { text: string; source: string; url: string };
  aiMade?: boolean; // AI factory ne banaya?
  createdAt?: string; // database mein kab bana (AI + users ke chats)
  author?: string; // kisi user ne banaya ho toh uska @naam
  authorLook?: { avatar: string; color: string }; // creator ka emoji avatar + rang
  likes?: number; // ❤️ ginti (database se)
  comments?: number; // 💬 ginti
  remixOf?: { slug: string; group: string }; // kis chat ka remix hai
  challenge?: string; // kis din ke challenge ki entry, jaise "2026-11-26"
  en?: ChatEn; // English translation (AI se, database mein save)
  hd?: ChatEn; // हिंदी (Devanagari) translation
  coauthor?: string; // 🤝 collab chat ka doosra likhne wala
  authorLevel?: Level; // creator ka badge level (likes se)
  exam?: { board: string; subject: string; topic: string }; // 📖 exam mode ka chat
};

export type Level = "bronze" | "silver" | "gold";
export const LEVELS: Record<Level, { icon: string; label: string; min: number }> = {
  bronze: { icon: "🥉", label: "Bronze", min: 10 },
  silver: { icon: "🥈", label: "Silver", min: 100 },
  gold: { icon: "🥇", label: "Gold", min: 500 },
};
// Total likes (aur followers) se level
export function levelFor(likes: number, followers = 0): Level | undefined {
  if (likes >= 500 || followers >= 100) return "gold";
  if (likes >= 100 || followers >= 25) return "silver";
  if (likes >= 10 || followers >= 5) return "bronze";
  return undefined;
}

// English version: lines[i] = chat.lines[i] ka text (typing line ke liye "")
export type ChatEn = { group: string; hook: string; lines: string[]; fact: string };

// Chat ko English mein badlo (translation na ho toh waisa hi). Naam (characters) nahi badalte.
export function localize(chat: Chat, lang: "en" | "hd" = "en"): Chat {
  const en = lang === "hd" ? chat.hd : chat.en;
  if (!en) return chat;
  return {
    ...chat,
    group: en.group || chat.group,
    hook: en.hook || chat.hook,
    lines: chat.lines.map((l, i) => ("text" in l && en.lines[i] ? { ...l, text: en.lines[i] } : l)),
    fact: { ...chat.fact, text: en.fact || chat.fact.text },
  };
}

const handChats: Chat[] = [
  {
    slug: "pluto-ko-nikala",
    group: "Solar System Official 🪐",
    hook: "Pluto ko group se nikaal diya gaya 💀",
    era: "2006",
    category: "Space",
    trending: true,
    cover: "#1F6FB2",
    members: [
      { name: "Sun", color: "#B8480A", short: "SU" },
      { name: "Earth", color: "#1F6FB2", short: "EA" },
      { name: "Jupiter", color: "#8A5300", short: "JU" },
      { name: "Pluto", color: "#8B3FA8", short: "PL" },
      { name: "IAU (Admin)", color: "#C2412D", short: "IA" },
      { name: "Moon", color: "#3A4664", short: "MO" },
    ],
    lines: [
      { kind: "msg", from: "Sun", text: "Good morning family ☀️ attendance lagao" },
      { kind: "msg", from: "Earth", text: "Present 🌍" },
      { kind: "msg", from: "Jupiter", text: "Present. Sabse bada bhi main hi hoon, yaad rahe 💪" },
      { kind: "msg", from: "Pluto", text: "Present sir 🥺" },
      { kind: "msg", from: "IAU (Admin)", text: "Ek announcement hai. 2006 se Pluto planet nahi rahega" },
      { kind: "msg", from: "Pluto", text: "Kya?? 76 saal se planet hoon main!" },
      { kind: "msg", from: "IAU (Admin)", text: "Size dekho apna. Chaand se bhi chhote ho" },
      { kind: "msg", from: "Moon", text: "💀💀💀" },
      { kind: "msg", from: "Pluto", text: "Bhai tu toh chup reh, tu khud kisi ke peeche ghoomta hai" },
      { kind: "system", text: "IAU removed Pluto" },
      { kind: "system", text: "Pluto added to \"Dwarf Planets 🥲\"" },
    ],
    fact: {
      text: "Pluto 1930 mein khoja gaya tha. 2006 mein IAU ne use \"dwarf planet\" bana diya. Woh hamare Chaand se bhi chhota hai.",
      source: "NASA",
      url: "https://science.nasa.gov/dwarf-planets/pluto/",
    },
  },
  {
    slug: "newton-ki-chhutti",
    group: "Cambridge Batch 1665 🍎",
    hook: "Plague ki chhutti mein sab so rahe the, Newton calculus bana raha tha",
    era: "1665",
    category: "Science",
    cover: "#B8480A",
    members: [
      { name: "Principal", color: "#3A4664", short: "PR" },
      { name: "Rahul", color: "#2E7D5B", short: "RA" },
      { name: "Newton", color: "#B8480A", short: "IN" },
    ],
    lines: [
      { kind: "msg", from: "Principal", text: "Plague ki wajah se college band. Sab ghar jao 😷" },
      { kind: "msg", from: "Rahul", text: "YESSS chhutti 🥳 Netflix and chill" },
      { kind: "msg", from: "Newton", text: "Main bhi ghar ja raha hoon, thoda padhunga" },
      { kind: "msg", from: "Rahul", text: "Bhai chhutti mein kaun padhta hai 🙄" },
      { kind: "time", text: "1.5 saal baad" },
      { kind: "msg", from: "Rahul", text: "Kya kiya chhutti mein?" },
      { kind: "msg", from: "Newton", text: "Calculus banaya. Gravity samjhi. Light pe research ki." },
      { kind: "msg", from: "Rahul", text: "..." },
      { kind: "msg", from: "Rahul", text: "Maine aam khaaye the 🥭" },
      { kind: "system", text: "Rahul left the group" },
    ],
    fact: {
      text: "1665-66 mein plague ki wajah se Cambridge band hua aur Newton ghar chale gaye. Isi chhutti mein unhone calculus, gravity aur light (optics) pe apna sabse bada kaam kiya.",
      source: "Britannica",
      url: "https://www.britannica.com/biography/Isaac-Newton",
    },
  },
  {
    slug: "eiffel-tower-ka-drama",
    group: "Paris Artists Association 🎨",
    hook: "Paris ke artists ko Eiffel Tower se nafrat thi. Phir...",
    era: "1887",
    category: "History",
    cover: "#8A5300",
    members: [
      { name: "Eiffel", color: "#8A5300", short: "GE" },
      { name: "Artist 1", color: "#8B3FA8", short: "A1" },
      { name: "Artist 2", color: "#C2412D", short: "A2" },
      { name: "Govt", color: "#1F6FB2", short: "GV" },
    ],
    lines: [
      { kind: "msg", from: "Eiffel", text: "Guys Paris ke liye ek surprise hai 😏" },
      { kind: "msg", from: "Eiffel", text: "300 meter ka lohe ka tower 🗼" },
      { kind: "msg", from: "Artist 1", text: "Ye tower hai ya mobile ka network khamba? 💀" },
      { kind: "msg", from: "Artist 2", text: "Humne iske khilaaf letter likh diya hai. Paris ki beizzati hai" },
      { kind: "msg", from: "Govt", text: "Tension mat lo, 20 saal baad tod denge" },
      { kind: "msg", from: "Eiffel", text: "🙂 dekhte hain" },
      { kind: "system", text: "Eiffel ne tower pe radio antenna lagaya" },
      { kind: "msg", from: "Govt", text: "Arre ye toh kaam ki cheez hai. Rehne do" },
      { kind: "msg", from: "Artist 1", text: "Bhai mujhe photo khinchwani hai tower ke saath 📸" },
      { kind: "msg", from: "Artist 2", text: "Gaddar 😤" },
    ],
    fact: {
      text: "1887 mein Paris ke artists ne Eiffel Tower ke khilaaf protest letter likha tha. Tower 20 saal ke liye bana tha, lekin radio antenna ke kaam aane ki wajah se bach gaya.",
      source: "Britannica",
      url: "https://www.britannica.com/topic/Eiffel-Tower-Paris-France",
    },
  },
  {
    slug: "zero-kisne-diya",
    group: "International Maths Club 0️⃣",
    hook: "Romans ko zero likhne bola, phir 'typing...' hi chalta raha",
    era: "628 AD",
    category: "Maths",
    cover: "#2E7D5B",
    members: [
      { name: "Brahmagupta", color: "#C2412D", short: "BG" },
      { name: "Romans", color: "#8B3FA8", short: "RO" },
    ],
    lines: [
      { kind: "msg", from: "Brahmagupta", text: "Maine zero ke rules likh diye 📜" },
      { kind: "msg", from: "Romans", text: "Zero? Woh kya hota hai? Hum toh X, V, L se kaam chala lete hain 😎" },
      { kind: "msg", from: "Brahmagupta", text: "Accha, 2025 Roman mein likh ke dikhao" },
      { kind: "msg", from: "Romans", text: "MMXXV" },
      { kind: "msg", from: "Brahmagupta", text: "Aur 0 likh ke dikhao" },
      { kind: "msg", from: "Romans", text: "..." },
      { kind: "typing", from: "Romans" },
      { kind: "typing", from: "Romans" },
      { kind: "msg", from: "Brahmagupta", text: "Bhai tumhari maths aur tumhara empire, dono ek din gir jaayenge 🙂" },
      { kind: "system", text: "Romans left the group" },
    ],
    fact: {
      text: "Brahmagupta ne 628 AD mein apni kitaab Brahmasphutasiddhanta mein zero ko ek number ki tarah use karne ke rules likhe. Roman numerals mein zero tha hi nahi.",
      source: "Britannica",
      url: "https://www.britannica.com/biography/Brahmagupta",
    },
  },
  {
    slug: "chandrayaan-vs-luna",
    group: "Chaand Pe Kaun Pehle 🌕",
    hook: "Russia: 'budget dekh tera 😂' — phir jo hua...",
    era: "2023",
    category: "Space",
    trending: true,
    cover: "#14213D",
    members: [
      { name: "Luna-25", color: "#C2412D", short: "LU" },
      { name: "Chandrayaan-3", color: "#B8480A", short: "C3" },
      { name: "Moon", color: "#3A4664", short: "MO" },
    ],
    lines: [
      { kind: "msg", from: "Luna-25", text: "Main 2 din mein chaand ke South Pole pe land karunga 😎 itihaas banega" },
      { kind: "msg", from: "Chandrayaan-3", text: "Best of luck bhai. Main aaram se aa raha hoon 🙏" },
      { kind: "msg", from: "Luna-25", text: "Aaram se? Haha. Budget dekh tera 😂" },
      { kind: "system", text: "Luna-25 crashed" },
      { kind: "system", text: "Luna-25 left the group" },
      { kind: "msg", from: "Chandrayaan-3", text: "..." },
      { kind: "msg", from: "Chandrayaan-3", text: "Landing successful 🇮🇳✅" },
      { kind: "msg", from: "Moon", text: "Welcome beta. Yahan pehli baar koi aaya hai 🥹" },
      { kind: "msg", from: "Chandrayaan-3", text: "Budget kam tha, dimaag nahi 😌" },
    ],
    fact: {
      text: "23 August 2023 ko Chandrayaan-3 chaand ke South Pole ke paas land karne wala pehla mission bana. Russia ka Luna-25 usse kuch din pehle crash ho gaya tha.",
      source: "ISRO",
      url: "https://www.isro.gov.in/Chandrayaan3_Details.html",
    },
  },
  {
    slug: "edison-vs-tesla",
    group: "Bijli Wale Bhaiya ⚡",
    hook: "Edison ka $50,000 wala 'mazaak' Tesla ko bhaari pada... ya Edison ko?",
    era: "1884",
    category: "Inventions",
    trending: true,
    cover: "#8B3FA8",
    members: [
      { name: "Edison", color: "#B8480A", short: "TE" },
      { name: "Tesla", color: "#1F6FB2", short: "NT" },
      { name: "Westinghouse", color: "#2E7D5B", short: "GW" },
    ],
    lines: [
      { kind: "msg", from: "Edison", text: "Mera DC current best hai. Bas har 2 km pe ek power station lagana padega 😌" },
      { kind: "msg", from: "Tesla", text: "Bhai tu bijli bech raha hai ya power station ki franchise? 💀" },
      { kind: "msg", from: "Edison", text: "Bhool gaya? Tu mere yahan naukri karta tha" },
      { kind: "msg", from: "Tesla", text: "Haan, aur wo $50,000 ka wada bhi yaad hai 🙂" },
      { kind: "msg", from: "Edison", text: "Arre woh toh mazaak tha. Tujhe American humour samajh nahi aata" },
      { kind: "msg", from: "Westinghouse", text: "Tesla bhai, idhar aa jao. Paise bhi denge, mazaak bhi nahi karenge 🤝" },
      { kind: "msg", from: "Tesla", text: "Done ✅" },
      { kind: "system", text: "Tesla ne group ka naam badla: \"AC Wale Bhaiya ⚡\"" },
      { kind: "system", text: "Edison left the group" },
    ],
    fact: {
      text: "Tesla ne 1884 mein kuch mahine Edison ki company mein kaam kiya. Tesla ke mutabik Edison ne $50,000 ka wada karke use mazaak bata diya. Aakhir mein Tesla ka AC current jeeta, aaj ghar-ghar mein wahi aata hai.",
      source: "Britannica",
      url: "https://www.britannica.com/biography/Nikola-Tesla",
    },
  },
  {
    slug: "columbus-ka-india",
    group: "Naya Desh Dhoondo 🌊",
    hook: "Columbus: INDIA MIL GAYA 🎉  Vasco da Gama: bhai...",
    era: "1490s",
    category: "History",
    cover: "#C2412D",
    members: [
      { name: "Columbus", color: "#B8480A", short: "CC" },
      { name: "Queen Isabella", color: "#8B3FA8", short: "QI" },
      { name: "Vasco da Gama", color: "#1F6FB2", short: "VG" },
    ],
    lines: [
      { kind: "msg", from: "Columbus", text: "Bhaiyo, INDIA MIL GAYA!! 🎉🎉" },
      { kind: "msg", from: "Columbus", text: "Yahan ke log bahut friendly hain. Inko Indians bulaunga" },
      { kind: "msg", from: "Queen Isabella", text: "Shabaash! Masale kahan hain? Paisa wasool karo 💰" },
      { kind: "msg", from: "Vasco da Gama", text: "bhai tu hai kahan exactly?" },
      { kind: "msg", from: "Columbus", text: "India 😎 location bhej raha hoon" },
      { kind: "msg", from: "Vasco da Gama", text: "Main India mein baitha hoon. Tu America mein hai 💀" },
      { kind: "system", text: "Columbus left the group" },
    ],
    fact: {
      text: "Columbus 1492 mein America pahuncha, lekin marte dam tak maanta raha ki woh Asia ke paas tha. Asli samundari raasta Vasco da Gama ne 1498 mein dhoondha.",
      source: "Britannica",
      url: "https://www.britannica.com/biography/Christopher-Columbus",
    },
  },
  // ---------------- Batch 2: dark + savage 😈 ----------------
  {
    slug: "napoleon-ka-kad",
    group: "Kad Ka Sawaal 📏",
    hook: "Napoleon ne aadha Europe jeeta, par ek cartoonist se haar gaya",
    era: "1800s",
    category: "History",
    trending: true,
    cover: "#1F6FB2",
    members: [
      { name: "Napoleon", color: "#1F6FB2", short: "NB" },
      { name: "British Cartoonist", color: "#C2412D", short: "BC" },
      { name: "Aam Aadmi", color: "#2E7D5B", short: "AA" },
    ],
    lines: [
      { kind: "msg", from: "Napoleon", text: "Aadha Europe jeet liya maine 😎 koi shaq?" },
      { kind: "msg", from: "British Cartoonist", text: "Shaq nahi. Bas ye batao, stool pe khade hoke jeeta ya seedhi lagake? 🪜" },
      { kind: "msg", from: "Napoleon", text: "Main 5 foot 7 hoon! Apne zamane ke average se zyada!" },
      { kind: "msg", from: "British Cartoonist", text: "Fact se kya hota hai bhai. Maine cartoon bana diya hai 🖍️" },
      { kind: "msg", from: "Aam Aadmi", text: "Bhai cartoon mein toh tu ghutne tak aata hai 💀" },
      { kind: "system", text: "British Cartoonist ne group icon badla: 🤏" },
      { kind: "msg", from: "Napoleon", text: "Maine Italy jeeta, Egypt gaya, poore desh ka kanoon likh diya..." },
      { kind: "msg", from: "British Cartoonist", text: "Aur maine sirf ek drawing banayi. 200 saal baad bhi log tujhe 'chhotu' hi bolte hain 🙂" },
      { kind: "typing", from: "Napoleon" },
      { kind: "msg", from: "Napoleon", text: "Waterloo pe haara, chalo maan liya. Par ye beizzati?" },
      { kind: "msg", from: "British Cartoonist", text: "Dono ka credit hamari team ko 🫡" },
    ],
    fact: {
      text: "Napoleon chhote nahi the: unki height lagbhag 5 foot 6-7 inch thi. French inch angrezi inch se lamba hota tha, isliye naap mein confusion hua. Baaki kaam British cartoonists ne kiya, jo unhe 'Little Boney' bana ke chhota dikhate the.",
      source: "Britannica",
      url: "https://www.britannica.com/story/was-napoleon-short",
    },
  },
  {
    slug: "emu-war",
    group: "Operation Emu 🪖",
    hook: "Army machine guns lekar gayi. Emus ne kaha: 'Seen' ✓✓",
    era: "1932",
    category: "History",
    trending: true,
    cover: "#8A5300",
    members: [
      { name: "Farmers", color: "#2E7D5B", short: "FA" },
      { name: "Australian Army", color: "#1F6FB2", short: "AU" },
      { name: "Emus", color: "#8A5300", short: "EM" },
      { name: "Machine Gun", color: "#3A4664", short: "MG" },
    ],
    lines: [
      { kind: "msg", from: "Farmers", text: "Sir, hazaaron emu hamari fasal kha gaye 😭 kuch karo" },
      { kind: "msg", from: "Australian Army", text: "Tension mat lo. Machine guns la rahe hain. 2 din ka kaam hai 😎" },
      { kind: "msg", from: "Emus", text: "Seen ✓✓" },
      { kind: "msg", from: "Machine Gun", text: "Ratatatata 🔫" },
      { kind: "msg", from: "Emus", text: "Bhai hum 50 km/h bhaagte hain aur jhund toot ke chaaron taraf bikhar jaata hai. Kisko maarega? 🏃‍♂️" },
      { kind: "system", text: "Machine Gun jam ho gayi" },
      { kind: "msg", from: "Australian Army", text: "Plan B: gun truck pe lagao, peecha karo!" },
      { kind: "msg", from: "Emus", text: "Kaccha raasta hai bhai. Truck uchhal raha hai, gunner nishana nahi le pa raha 😂" },
      { kind: "time", text: "Kuch hafte baad" },
      { kind: "msg", from: "Farmers", text: "Sir, emu toh abhi bhi wahin hain 🙂" },
      { kind: "system", text: "Australian Army left the group" },
      { kind: "msg", from: "Emus", text: "GG. Agli baar tank lana 🐦👑" },
    ],
    fact: {
      text: "1932 mein Western Australia mein fasal bachane ke liye army machine guns lekar emus se ladne gayi. Kai hafton ki koshish ke baad army ko wapas bula liya gaya, aur emus ki aabadi pe koi khaas asar nahi pada. Isse 'Emu War' kehte hain.",
      source: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Emu_War",
    },
  },
  {
    slug: "pisa-ka-tower",
    group: "Pisa Construction Pvt. Ltd. 🏗️",
    hook: "Architect: 'Tedha nahi hai, style hai' 💅",
    era: "1173",
    category: "History",
    cover: "#C2412D",
    members: [
      { name: "Architect", color: "#C2412D", short: "AR" },
      { name: "Mazdoor", color: "#2E7D5B", short: "MZ" },
      { name: "Zameen", color: "#8A5300", short: "ZM" },
      { name: "Tourist", color: "#1F6FB2", short: "TO" },
    ],
    lines: [
      { kind: "msg", from: "Architect", text: "Neeche ki manzilein ready ✅ ab upar banate hain" },
      { kind: "msg", from: "Mazdoor", text: "Sir... building thodi tedhi lag rahi hai" },
      { kind: "msg", from: "Architect", text: "Tedhi nahi, style hai 💅" },
      { kind: "msg", from: "Zameen", text: "Main naram mitti hoon bhai. Plan dikhaya hota toh pehle hi mana kar deti 🫠" },
      { kind: "msg", from: "Architect", text: "Theek hai, agli manzilein ek taraf se lambi bana do. Balance ho jaayega" },
      { kind: "msg", from: "Mazdoor", text: "Sir isse toh tower kele jaisa mud jaayega 🍌" },
      { kind: "time", text: "Lagbhag 199 saal baad" },
      { kind: "msg", from: "Mazdoor", text: "Tower ban gaya. Ab bhi tedha hai 🙂" },
      { kind: "msg", from: "Architect", text: "Mujhpe mat daalo, main toh 150 saal pehle retire ho gaya" },
      { kind: "msg", from: "Tourist", text: "OMG ek photo dhakka dete hue 📸🤌" },
      { kind: "system", text: "Zameen ne group ka naam badla: \"Meri Galti Nahi\"" },
    ],
    fact: {
      text: "Pisa ka tower 1173 mein banna shuru hua aur kuch hi saal mein naram zameen ki wajah se jhukne laga. Baad ki manzilein ek taraf se oonchi banakar jhukav ko balance karne ki koshish hui, isliye tower halka sa muda hua hai. Poora banne mein lagbhag 199 saal lage.",
      source: "Britannica",
      url: "https://www.britannica.com/topic/Leaning-Tower-of-Pisa",
    },
  },
  {
    slug: "mars-orbiter-units",
    group: "Mission Mars 🔴",
    hook: "Ek team inch mein, doosri meter mein. Mars ne kaha: 'dono jao' 🔥",
    era: "1999",
    category: "Space",
    trending: true,
    cover: "#C2412D",
    members: [
      { name: "Orbiter", color: "#3A4664", short: "OR" },
      { name: "Team Metric", color: "#1F6FB2", short: "TM" },
      { name: "Team Pound", color: "#B8480A", short: "TP" },
      { name: "Mars", color: "#C2412D", short: "MA" },
    ],
    lines: [
      { kind: "msg", from: "Orbiter", text: "9 mahine ka safar khatam. Mars aa gaya! Orbit mein ghus raha hoon 🛰️" },
      { kind: "msg", from: "Team Metric", text: "Thruster ka data bhejo. Newton-seconds mein" },
      { kind: "msg", from: "Team Pound", text: "Bhej diya 👍 pound-force mein, jaise hamesha" },
      { kind: "msg", from: "Team Metric", text: "..." },
      { kind: "msg", from: "Team Metric", text: "POUND??" },
      { kind: "msg", from: "Mars", text: "Bhai tera orbiter mere atmosphere mein bahut neeche aa gaya hai 🔥" },
      { kind: "msg", from: "Orbiter", text: "Garmi lag rahi hai doston, kuch toh gadbad h—" },
      { kind: "system", text: "Orbiter left the group (permanently)" },
      { kind: "msg", from: "Team Pound", text: "Toh... units likhna zaroori tha kya? 🙂" },
      { kind: "msg", from: "Mars", text: "Karodon ka gadget, ek unit ki galti. Mere museum mein swagat hai 🪦" },
    ],
    fact: {
      text: "1999 mein NASA ka Mars Climate Orbiter kho gaya. Ek team ka software pound-force units mein data de raha tha, jabki doosri team metric (newton) units maan rahi thi. Galat hisaab se orbiter Mars ke bahut paas chala gaya aur nasht ho gaya.",
      source: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Mars_Climate_Orbiter",
    },
  },
  {
    slug: "ketchup-dawai",
    group: "Dawai Ki Dukaan 💊",
    hook: "Doctor ne pet dard ke liye ketchup ki goliyan likh di 🍅",
    era: "1830s",
    category: "Science",
    cover: "#C2412D",
    members: [
      { name: "Mareez", color: "#2E7D5B", short: "MR" },
      { name: "Doctor", color: "#1F6FB2", short: "DR" },
      { name: "Ketchup", color: "#C2412D", short: "KE" },
    ],
    lines: [
      { kind: "msg", from: "Mareez", text: "Doctor sahab, pet mein bahut dard hai 😩" },
      { kind: "msg", from: "Doctor", text: "Koi baat nahi. Ye lo, tomato ketchup ki goliyan 💊🍅" },
      { kind: "msg", from: "Mareez", text: "Ketchup?? Samose wala??" },
      { kind: "msg", from: "Doctor", text: "1830s chal raha hai beta. Ye dawai hai. Badhazmi, dast, sab theek 😌" },
      { kind: "msg", from: "Ketchup", text: "Mujhe bhi aaj hi pata chala main doctor hoon 🥼" },
      { kind: "msg", from: "Mareez", text: "Aur ye goliyan itni bik kyun rahi hain?" },
      { kind: "msg", from: "Doctor", text: "Marketing 😌 aur thoda sa jhooth" },
      { kind: "time", text: "Kuch saal baad" },
      { kind: "msg", from: "Ketchup", text: "Doctor wala career khatam. Ab French fries ke saath settle ho gaya hoon 🍟" },
      { kind: "system", text: "Doctor left the group" },
      { kind: "msg", from: "Mareez", text: "Pet abhi bhi dukh raha hai, par fries achhe lag rahe hain 🙂" },
    ],
    fact: {
      text: "1830s mein America mein tomato ketchup ko dawai ki tarah becha gaya. 'Tomato pills' bhi bane, jinhe pet ki takleefon ka ilaaj bataya jaata tha. Baad mein ye daave jhoothe nikle aur ketchup wapas khaane ki cheez ban gaya.",
      source: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Ketchup",
    },
  },
  {
    slug: "sweden-dagen-h",
    group: "Sweden Traffic Dept 🚗",
    hook: "Ek raat mein poore desh ne road ki side badal di 😳",
    era: "1967",
    category: "History",
    cover: "#1F6FB2",
    members: [
      { name: "Sweden Govt", color: "#1F6FB2", short: "SE" },
      { name: "Drivers", color: "#2E7D5B", short: "DR" },
      { name: "Left Lane", color: "#8B3FA8", short: "LL" },
      { name: "Right Lane", color: "#B8480A", short: "RL" },
    ],
    lines: [
      { kind: "msg", from: "Sweden Govt", text: "Announcement 📢 Kal subah se sab gaadiyan RIGHT side chalengi" },
      { kind: "msg", from: "Drivers", text: "KAL SE?? Saalon se left mein chala rahe hain 😳" },
      { kind: "msg", from: "Left Lane", text: "Mujhe chhod ke ja rahe ho? Itne saal ka saath? 💔" },
      { kind: "msg", from: "Right Lane", text: "Finally meri bhi koi value hai 😎" },
      { kind: "msg", from: "Sweden Govt", text: "Subah 5 baje sab gaadiyan rukengi, dheere se side badlengi, phir chalengi" },
      { kind: "msg", from: "Drivers", text: "Aur jo so raha hoga?" },
      { kind: "msg", from: "Sweden Govt", text: "Woh jaagega toh ulta chalega. Isliye sab dheere chalana 🙂" },
      { kind: "system", text: "Poore desh ne ek saath side badli" },
      { kind: "msg", from: "Right Lane", text: "Bhai itni bheed? Main toh pressure mein aa gayi 😵" },
      { kind: "msg", from: "Left Lane", text: "Ab mujhe sirf overtake ke liye yaad karte hain 🥲" },
    ],
    fact: {
      text: "3 September 1967 ko Sweden ne ek hi din mein left side se right side driving shuru ki. Subah 5 baje se pehle traffic rok kar sab gaadiyan side badal ke chalin. Is din ko 'Dagen H' kehte hain.",
      source: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Dagen_H",
    },
  },
  {
    slug: "olympic-marathon-1904",
    group: "Olympic Marathon 1904 🏃",
    hook: "Ek ne car mein lift li, ek ne zeher piya, ek so gaya. Sab Olympics mein 💀",
    era: "1904",
    category: "Sports",
    trending: true,
    cover: "#2E7D5B",
    members: [
      { name: "Fred Lorz", color: "#B8480A", short: "FL" },
      { name: "Thomas Hicks", color: "#1F6FB2", short: "TH" },
      { name: "Coach", color: "#3A4664", short: "CO" },
      { name: "Félix Carvajal", color: "#2E7D5B", short: "FC" },
      { name: "Judges", color: "#C2412D", short: "JU" },
    ],
    lines: [
      { kind: "msg", from: "Fred Lorz", text: "Bhaiyo main toh sabse aage nikal gaya 🏃💨" },
      { kind: "msg", from: "Thomas Hicks", text: "Itni jaldi kaise?? Main toh mar raha hoon 🥵" },
      { kind: "msg", from: "Fred Lorz", text: "Raste mein thodi door car mein baith gaya tha 🚗 shhh" },
      { kind: "msg", from: "Félix Carvajal", text: "Main ped se apple tod ke kha raha hoon 🍎 bhookh lagi thi" },
      { kind: "msg", from: "Félix Carvajal", text: "Apple sade hue the... pet kharab. Thoda so jaata hoon 😴" },
      { kind: "msg", from: "Coach", text: "Hicks, ye lo special energy drink 🧪" },
      { kind: "msg", from: "Thomas Hicks", text: "Isme kya hai?" },
      { kind: "msg", from: "Coach", text: "Mat poochho. Bas peeyo aur bhaago 🙂" },
      { kind: "system", text: "Fred Lorz ne finish line cross ki 🏆" },
      { kind: "msg", from: "Judges", text: "Car wala bhi jeetega? Disqualified ❌" },
      { kind: "system", text: "Fred Lorz left the group" },
      { kind: "msg", from: "Félix Carvajal", text: "Main so ke uthke bhi 4th aaya 😎 discipline hai bhai" },
    ],
    fact: {
      text: "1904 St. Louis Olympics marathon mein Fred Lorz raste mein car se lift lekar pehle pahuncha aur pakda gaya. Asli winner Thomas Hicks ko race ke beech coach ne brandy ke saath strychnine diya, jo tab stimulant maana jaata tha. Cuba ke Félix Carvajal ne sade apple khaye, jhapki li, phir bhi 4th aaye.",
      source: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Athletics_at_the_1904_Summer_Olympics_%E2%80%93_Men%27s_marathon",
    },
  },
  {
    slug: "shampoo-champi",
    group: "Brighton Champi Club 🧴",
    hook: "Angrez 200 saal ka tax le gaye, aur 'champi' bhi 🙂",
    era: "1814",
    category: "Inventions",
    cover: "#8B3FA8",
    members: [
      { name: "Sake Dean Mahomed", color: "#B8480A", short: "SD" },
      { name: "Angrez Customer", color: "#1F6FB2", short: "AC" },
      { name: "English Dictionary", color: "#3A4664", short: "ED" },
    ],
    lines: [
      { kind: "msg", from: "Angrez Customer", text: "Hello, mera sar phat raha hai. London ka mausam 😩" },
      { kind: "msg", from: "Sake Dean Mahomed", text: "Baitho saab. Champi karte hain 💆" },
      { kind: "msg", from: "Angrez Customer", text: "Cham...pee? What is champi?" },
      { kind: "msg", from: "Sake Dean Mahomed", text: "Tel, maalish, garam bhaap. Hindustan ka jaadu ✨" },
      { kind: "msg", from: "Angrez Customer", text: "OH. MY. GOD. Ye toh divine hai 😍 kal phir aaunga" },
      { kind: "msg", from: "English Dictionary", text: "Achha word hai. Main le raha hoon. Aaj se 'shampoo' 📖" },
      { kind: "msg", from: "Sake Dean Mahomed", text: "Credit?" },
      { kind: "typing", from: "English Dictionary" },
      { kind: "system", text: "English Dictionary ne topic badal diya" },
      { kind: "msg", from: "Sake Dean Mahomed", text: "Kohinoor le gaye, chai ki aadat le gaye, ab champi bhi? Kuch toh chhod dete 🙂" },
    ],
    fact: {
      text: "Patna mein janme Sake Dean Mahomed ne 1814 mein England ke Brighton mein 'shampooing' bath shuru kiya, jisme Indian style maalish hoti thi. Angrezi shabd 'shampoo' Hindi ke 'champo' (dabana, maalish karna) se aaya hai.",
      source: "Wikipedia",
      url: "https://en.wikipedia.org/wiki/Sake_Dean_Mahomed",
    },
  },
];

// Website pe dikhne wale saare haath-likhe chats
export const seedChats: Chat[] = [...handChats, ...moreChats];

export function memberOf(chat: Chat, name: string): Member {
  return (
    chat.members.find((m) => m.name === name) ?? {
      name,
      color: "#3A4664",
      short: name.slice(0, 2).toUpperCase(),
    }
  );
}

// Share image (OG) mein emoji ke liye internet chahiye, isliye wahan hata dete hain
export function stripEmoji(s: string) {
  return s
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{20E3}\u{200D}\u{2713}\u{2714}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}
