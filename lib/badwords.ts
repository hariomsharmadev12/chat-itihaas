// 🚫 Gaali aur gande shabd pakadne wala filter (koi AI nahi, seedha code).
// Browser (post se pehle) aur server (post ke waqt) dono yahi chalate hain.
// Naya shabd block karna ho toh neeche ki list mein jod do.

// Poore shabd (Roman Hindi + English). Sirf poora shabd match hota hai, toh "chhod do", "chakka", "kutta" jaise aam shabd chalte hain.
const WORDS = [
  // Hindi / Hinglish gaali
  "mc", "bc", "bkl", "bsdk", "bhosdk", "mkc", "bhenchod", "behenchod", "bhanchod", "benchod", "madarchod", "maderchod", "madarchot",
  "chutiya", "chutiye", "chutia", "chootiya", "chut", "choot", "chodu", "chudai",
  "bhosdi", "bhosdike", "bhosda", "bhosdiwala", "bhosadi", "gaand", "gand", "gandu", "gaandu", "lund", "lauda", "lavda", "lawda",
  "loda", "lode", "lodu", "lavde", "lawde", "laude", "randi", "randwa", "raand", "harami", "haramkhor", "haramzada", "haramzade",
  "kamina", "kamine", "kutiya", "jhant", "jhaant", "jhantu", "tatte", "tatti", "hijra",
  "chinal", "chhinal", "bhadwa", "bhadwe", "dalla", "kanjar", "muth", "mutth", "betichod",
  // English
  "fuck", "fucker", "fucking", "fck", "fuk", "motherfucker", "mf", "shit", "bitch", "bastard", "asshole", "dick", "cock", "pussy",
  "cunt", "whore", "slut", "porn", "sex", "sexy", "nude", "nudes", "boobs", "boob", "tits", "penis", "vagina", "horny", "rape",
  "retard", "nigga", "nigger", "faggot", "fag",
];

// Lambe, pakke gaali wale tukde: shabd ke andar chhupe ho tab bhi pakdo (jaise "teribhenchodkahani")
const PARTS = ["madarchod", "maderchod", "bhenchod", "behenchod", "betichod", "bhosdi", "bhosda", "chutiy", "chootiy", "motherfuck", "fuck", "haramzad"];

// Devanagari
const HINDI = ["मादरचोद", "भेनचोद", "बहनचोद", "चूतिया", "चुतिया", "चूत", "भोसड़ी", "भोसडी", "भोसड़ा", "गांड", "गाँड", "गांडू", "लौड़ा", "लोड़ा", "लंड", "रंडी", "हरामी", "हरामज़ादा", "हरामजादा", "कमीना", "कुतिया", "झांट", "भड़वा"];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i", "*": "" };

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[0134578@$!*]/g, (ch) => LEET[ch] ?? ch)
    .replace(/(\p{L})\1{2,}/gu, "$1$1"); // "fuuuuck" -> "fuuck"
}

const wordSet = new Set(WORDS);

// Jo gande shabd mile unki list (khaali = sab theek)
export function findBadWords(text: string): string[] {
  const found = new Set<string>();
  // "500 BC" itihaas hai, gaali nahi
  // "E = mc²" physics hai, gaali nahi
  const t = normalize(text.replace(/\d[\d,]*\s*(b\.?\s?c\.?e?|a\.?\s?d\.?)(?![\p{L}])/giu, " ").replace(/\bmc\s*(²|\^\s*2|2)/giu, " "));

  // 1. Har shabd alag se (m.c / b-c jaise bhi: chhote tukde jodke dekho)
  const tokens = t.split(/[^\p{L}]+/u).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i].replace(/(\p{L})\1+/gu, "$1"); // "chuttiya" -> "chutiya"
    if (wordSet.has(tokens[i]) || wordSet.has(w)) found.add(tokens[i]);
    // "m c", "b.c": ek-ek akshar wale tukde jodo
    if (tokens[i].length === 1 && tokens[i + 1]?.length === 1 && wordSet.has(tokens[i] + tokens[i + 1])) found.add(tokens[i] + tokens[i + 1]);
  }

  // 2. Lambe gaali wale tukde, spaces/points hata ke bhi ("bhen chod", "m.a.d.a.r.c.h.o.d")
  const squashed = t.replace(/[^\p{L}]+/gu, "");
  for (const p of PARTS) if (squashed.includes(p) && ![...found].some((f) => f.includes(p) || p.includes(f))) found.add(p);

  // 3. Hindi script
  for (const h of HINDI) if (text.includes(h)) found.add(h);

  return [...found];
}

// User ko dikhane ke liye: "ch****a"
export function mask(word: string) {
  const chars = [...word];
  if (chars.length <= 2) return chars[0] + "*";
  return chars[0] + "*".repeat(chars.length - 2) + chars[chars.length - 1];
}
