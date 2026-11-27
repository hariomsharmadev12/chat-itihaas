// 📺 Series: ek topic ke chats, saal ke hisaab se (episode 1, 2, 3...), Netflix jaisa
import type { Category, Chat } from "./chats";

export type Series = { id: string; category: Category; icon: string; hi: string; en: string; hd: string };

export const SERIES: Series[] = [
  { id: "itihaas", category: "History", icon: "🏛️", hi: "Itihaas ke Kisse", en: "Tales from History", hd: "इतिहास के किस्से" },
  { id: "space", category: "Space", icon: "🚀", hi: "Space Race", en: "The Space Race", hd: "अंतरिक्ष की दौड़" },
  { id: "science", category: "Science", icon: "🔬", hi: "Science ke Legends", en: "Legends of Science", hd: "विज्ञान के दिग्गज" },
  { id: "inventions", category: "Inventions", icon: "💡", hi: "Jugaad se Invention tak", en: "Great Inventions", hd: "महान आविष्कार" },
  { id: "maths", category: "Maths", icon: "➗", hi: "Maths ke Jaadugar", en: "Wizards of Maths", hd: "गणित के जादूगर" },
  { id: "sports", category: "Sports", icon: "🏏", hi: "Khel ka Itihaas", en: "Sports History", hd: "खेल का इतिहास" },
  { id: "movies", category: "Movies", icon: "🎬", hi: "Filmy Itihaas", en: "Movie History", hd: "फ़िल्मी इतिहास" },
  { id: "tech", category: "Tech", icon: "💻", hi: "Tech ki Kahani", en: "The Story of Tech", hd: "टेक की कहानी" },
];

// "1665" -> 1665, "300 BC" -> -300, "1960s" -> 1960. Saal na mile toh aakhir mein.
export function yearOf(era: string) {
  const m = era.match(/(\d{1,4})/);
  if (!m) return 99999;
  const y = Number(m[1]);
  return /b\.?\s?c/i.test(era) ? -y : y;
}

// Pure logic: series ke episodes (sirf Facts wale chats, purane se naye)
export function episodesOf(s: Series, all: Chat[]) {
  return all.filter((c) => !c.author && !c.trending && c.category === s.category).sort((a, b) => yearOf(a.era) - yearOf(b.era));
}
