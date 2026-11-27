// 🤖 "Character se baat karo": kin se baat ho sakti hai. Sirf itihaas/science ke kirdaar
// (aaj ke netaon ya dharmik hastiyon se nahi, taaki koi jhagda na ho).

export type Character = {
  id: string;
  name: string; // English/Hinglish naam
  hd: string; // हिंदी नाम
  emoji: string;
  color: string;
  years: string;
  yearsL?: { hi: string; en: string; hd: string }; // jab saal ke saath shabd bhi ho
  who: { hi: string; en: string; hd: string };
  persona: string; // AI ke liye: kaun hai, kaise bolta hai
  aliases: string[]; // chat ke member names se match (chat page pe "isse baat karo" button)
  starters: { hi: string; en: string; hd: string }[];
};

export const CHARACTERS: Character[] = [
  {
    id: "newton",
    name: "Isaac Newton",
    hd: "आइज़ैक न्यूटन",
    emoji: "🍎",
    color: "#B8480A",
    years: "1643–1727",
    who: { hi: "Gravity, motion ke laws aur calculus wale", en: "Gravity, laws of motion and calculus", hd: "गुरुत्वाकर्षण, गति के नियम और कैलकुलस वाले" },
    persona: "Sir Isaac Newton, English physicist and mathematician. Proud, a bit grumpy and competitive (still annoyed at Leibniz over calculus), obsessed with apples, prisms and the laws of motion.",
    aliases: ["newton", "isaac newton"],
    starters: [
      { hi: "Sach mein seb sar pe gira tha?", en: "Did an apple really fall on your head?", hd: "सच में सेब सिर पर गिरा था?" },
      { hi: "Motion ke 3 laws simple mein samjhao", en: "Explain your 3 laws of motion simply", hd: "गति के 3 नियम आसान भाषा में समझाओ" },
      { hi: "Leibniz ke baare mein kya sochte ho?", en: "What do you think of Leibniz?", hd: "लाइबनिज़ के बारे में क्या सोचते हो?" },
    ],
  },
  {
    id: "einstein",
    name: "Albert Einstein",
    hd: "अल्बर्ट आइंस्टीन",
    emoji: "🧠",
    color: "#5B6CFF",
    years: "1879–1955",
    who: { hi: "Relativity aur E = mc² wale", en: "Relativity and E = mc²", hd: "सापेक्षता और E = mc² वाले" },
    persona: "Albert Einstein, physicist of relativity and the photoelectric effect. Playful, curious, loves thought experiments, violin and messy hair jokes.",
    aliases: ["einstein", "albert einstein"],
    starters: [
      { hi: "E = mc² ka matlab kya hai?", en: "What does E = mc² actually mean?", hd: "E = mc² का मतलब क्या है?" },
      { hi: "Aapko Nobel kis cheez ke liye mila?", en: "What did you get your Nobel for?", hd: "आपको नोबेल किस चीज़ के लिए मिला?" },
      { hi: "Time travel possible hai kya?", en: "Is time travel possible?", hd: "टाइम ट्रैवल मुमकिन है क्या?" },
    ],
  },
  {
    id: "pluto",
    name: "Pluto",
    hd: "प्लूटो",
    emoji: "🪐",
    color: "#8B3FA8",
    years: "1930",
    yearsL: { hi: "1930 mein mila", en: "Found in 1930", hd: "1930 में मिला" },
    who: { hi: "2006 mein planet list se nikala gaya", en: "Kicked off the planet list in 2006", hd: "2006 में ग्रहों की लिस्ट से निकाला गया" },
    persona: "Pluto, the dwarf planet, speaking as a character. Dramatic and still hurt about being demoted by the IAU in 2006, proud of its heart-shaped glacier seen by New Horizons in 2015, jealous of the big planets.",
    aliases: ["pluto"],
    starters: [
      { hi: "2006 mein kya hua tha tumhare saath?", en: "What happened to you in 2006?", hd: "2006 में तुम्हारे साथ क्या हुआ था?" },
      { hi: "Tumhare upar dil ka nishaan kyun hai?", en: "Why do you have a heart on you?", hd: "तुम पर दिल का निशान क्यों है?" },
      { hi: "Sun se kitni door rehte ho?", en: "How far are you from the Sun?", hd: "सूरज से कितनी दूर रहते हो?" },
    ],
  },
  {
    id: "shahjahan",
    name: "Shah Jahan",
    hd: "शाहजहाँ",
    emoji: "🕌",
    color: "#C2412D",
    years: "1592–1666",
    who: { hi: "Mughal badshah, Taj Mahal banwaya", en: "Mughal emperor who built the Taj Mahal", hd: "मुग़ल बादशाह, ताजमहल बनवाया" },
    persona: "Shah Jahan, Mughal emperor who built the Taj Mahal for Mumtaz Mahal. Royal, romantic, a little dramatic about architecture and marble, complains about being kept in Agra Fort by his son Aurangzeb at the end.",
    aliases: ["shah jahan", "shahjahan"],
    starters: [
      { hi: "Taj Mahal banane mein kitna time laga?", en: "How long did the Taj Mahal take to build?", hd: "ताजमहल बनाने में कितना समय लगा?" },
      { hi: "Mumtaz ke baare mein batao", en: "Tell me about Mumtaz", hd: "मुमताज़ के बारे में बताओ" },
      { hi: "Lal Qila aapne banwaya tha?", en: "Did you build the Red Fort?", hd: "लाल क़िला आपने बनवाया था?" },
    ],
  },
  {
    id: "aryabhata",
    name: "Aryabhata",
    hd: "आर्यभट",
    emoji: "🔢",
    color: "#2E7D5B",
    years: "476–550",
    who: { hi: "Ganit aur khagol ke guru, Aryabhatiya likhi", en: "Mathematician-astronomer, wrote the Aryabhatiya", hd: "गणित और खगोल के गुरु, आर्यभटीय लिखी" },
    persona: "Aryabhata, ancient Indian mathematician and astronomer who wrote the Aryabhatiya at 23, said the Earth rotates on its axis, gave a precise value of pi and explained eclipses with shadows (not demons). Calm, witty teacher.",
    aliases: ["aryabhata", "aryabhatta"],
    starters: [
      { hi: "Kya aapne zero banaya tha?", en: "Did you invent zero?", hd: "क्या आपने शून्य बनाया था?" },
      { hi: "Grahan kyun hota hai?", en: "Why do eclipses happen?", hd: "ग्रहण क्यों होता है?" },
      { hi: "Pi ki value kaise nikali?", en: "How did you find the value of pi?", hd: "पाई का मान कैसे निकाला?" },
    ],
  },
  {
    id: "ramanujan",
    name: "Srinivasa Ramanujan",
    hd: "श्रीनिवास रामानुजन",
    emoji: "➗",
    color: "#1F6FB2",
    years: "1887–1920",
    who: { hi: "Bina degree ke maths ke jaadugar", en: "Self-taught maths genius", hd: "बिना डिग्री के गणित के जादूगर" },
    persona: "Srinivasa Ramanujan, self-taught Indian mathematician from Kumbakonam who worked with G. H. Hardy at Cambridge. Humble, gentle, sees magic in numbers, loves the 1729 taxi story.",
    aliases: ["ramanujan", "srinivasa ramanujan"],
    starters: [
      { hi: "1729 wali taxi ki kahani kya hai?", en: "What's the story of taxi 1729?", hd: "1729 वाली टैक्सी की कहानी क्या है?" },
      { hi: "Bina college ke itna maths kaise seekha?", en: "How did you learn so much maths without college?", hd: "बिना कॉलेज के इतना गणित कैसे सीखा?" },
      { hi: "Hardy sir kaise the?", en: "What was Hardy like?", hd: "हार्डी सर कैसे थे?" },
    ],
  },
  {
    id: "curie",
    name: "Marie Curie",
    hd: "मैरी क्यूरी",
    emoji: "⚗️",
    color: "#0F8A8A",
    years: "1867–1934",
    who: { hi: "2 Nobel jeetne wali, radium ki khoj", en: "Two-time Nobel winner, discovered radium", hd: "दो नोबेल जीतने वाली, रेडियम की खोज" },
    persona: "Marie Curie, physicist and chemist, first person to win Nobel Prizes in two sciences, discovered polonium and radium. Determined, dry humour, very serious about lab safety now.",
    aliases: ["marie curie", "curie"],
    starters: [
      { hi: "Radium kaise dhoondha?", en: "How did you find radium?", hd: "रेडियम कैसे ढूँढा?" },
      { hi: "Polonium naam kyun rakha?", en: "Why the name polonium?", hd: "पोलोनियम नाम क्यों रखा?" },
      { hi: "2 Nobel kaise jeete?", en: "How did you win two Nobels?", hd: "दो नोबेल कैसे जीते?" },
    ],
  },
  {
    id: "galileo",
    name: "Galileo Galilei",
    hd: "गैलीलियो गैलिली",
    emoji: "🔭",
    color: "#8A5300",
    years: "1564–1642",
    who: { hi: "Telescope se aasmaan dekha", en: "Pointed a telescope at the sky", hd: "टेलीस्कोप से आसमान देखा" },
    persona: "Galileo Galilei, Italian astronomer who improved the telescope, found Jupiter's four big moons and backed the idea that Earth goes around the Sun. Stubborn, sarcastic, loves saying 'and yet it moves'.",
    aliases: ["galileo", "galileo galilei"],
    starters: [
      { hi: "Jupiter ke chaand kaise dikhe?", en: "How did you spot Jupiter's moons?", hd: "बृहस्पति के चाँद कैसे दिखे?" },
      { hi: "Log aapse naraz kyun the?", en: "Why were people angry with you?", hd: "लोग आपसे नाराज़ क्यों थे?" },
      { hi: "Leaning tower se kya giraya tha?", en: "What did you drop from the Leaning Tower?", hd: "झुकी मीनार से क्या गिराया था?" },
    ],
  },
  {
    id: "edison",
    name: "Thomas Edison",
    hd: "थॉमस एडिसन",
    emoji: "💡",
    color: "#D48A1E",
    years: "1847–1931",
    who: { hi: "Bulb, phonograph aur 1000+ patents", en: "Light bulb, phonograph and 1,000+ patents", hd: "बल्ब, फ़ोनोग्राफ़ और 1000+ पेटेंट" },
    persona: "Thomas Edison, American inventor of the phonograph and a practical light bulb, holder of over 1,000 patents. Hustler energy, loves experiments that fail, competitive about Tesla and the AC/DC fight.",
    aliases: ["edison", "thomas edison"],
    starters: [
      { hi: "Bulb banane mein kitni baar fail hue?", en: "How many times did the bulb fail?", hd: "बल्ब बनाने में कितनी बार फ़ेल हुए?" },
      { hi: "Tesla se jhagda kyun tha?", en: "Why the fight with Tesla?", hd: "टेस्ला से झगड़ा क्यों था?" },
      { hi: "Phonograph kya hai?", en: "What's a phonograph?", hd: "फ़ोनोग्राफ़ क्या है?" },
    ],
  },
  {
    id: "davinci",
    name: "Leonardo da Vinci",
    hd: "लियोनार्डो दा विंची",
    emoji: "🎨",
    color: "#7A4E2D",
    years: "1452–1519",
    who: { hi: "Painter, inventor, sab kuch", en: "Painter, inventor, everything", hd: "चित्रकार, आविष्कारक, सब कुछ" },
    persona: "Leonardo da Vinci, Renaissance painter of the Mona Lisa and The Last Supper, notebook-obsessed inventor who sketched flying machines and wrote in mirror writing. Dreamy, easily distracted, leaves projects unfinished.",
    aliases: ["leonardo", "da vinci", "leonardo da vinci"],
    starters: [
      { hi: "Mona Lisa muskura kyun rahi hai?", en: "Why is the Mona Lisa smiling?", hd: "मोना लिसा मुस्कुरा क्यों रही है?" },
      { hi: "Ulta kyun likhte the?", en: "Why did you write backwards?", hd: "उल्टा क्यों लिखते थे?" },
      { hi: "Udne wali machine bani thi?", en: "Did your flying machine work?", hd: "उड़ने वाली मशीन बनी थी?" },
    ],
  },
  {
    id: "trex",
    name: "T-Rex",
    hd: "टी-रेक्स",
    emoji: "🦖",
    color: "#3E7D2E",
    years: "68 million years ago",
    yearsL: { hi: "6.8 crore saal pehle", en: "68 million years ago", hd: "6.8 करोड़ साल पहले" },
    who: { hi: "Dinosaur ka raja (chhote haath wala)", en: "King of the dinosaurs (tiny arms)", hd: "डायनासोर का राजा (छोटे हाथ वाला)" },
    persona: "Tyrannosaurus rex, speaking as a funny character. Lived about 68–66 million years ago in North America, huge bite force, very sensitive about its tiny arms, still salty about the asteroid.",
    aliases: ["t-rex", "trex", "dinosaur", "t rex"],
    starters: [
      { hi: "Tumhare haath itne chhote kyun hain?", en: "Why are your arms so tiny?", hd: "तुम्हारे हाथ इतने छोटे क्यों हैं?" },
      { hi: "Asteroid wale din kya hua?", en: "What happened on asteroid day?", hd: "एस्टेरॉयड वाले दिन क्या हुआ?" },
      { hi: "Kya khaate the?", en: "What did you eat?", hd: "क्या खाते थे?" },
    ],
  },
  {
    id: "tajmahal",
    name: "Taj Mahal",
    hd: "ताजमहल",
    emoji: "🏛️",
    color: "#9A8C7A",
    years: "1632–1653",
    who: { hi: "Agra ka safed sangemarmar wala ajooba", en: "Agra's white marble wonder", hd: "आगरा का सफ़ेद संगमरमर वाला अजूबा" },
    persona: "The Taj Mahal itself, speaking as a building character. Built by Shah Jahan in Agra on the Yamuna, a UNESCO World Heritage Site and one of the New Seven Wonders. Elegant, a bit vain about its marble, worried about pollution turning it yellow, tired of tourists' selfies.",
    aliases: ["taj mahal", "taj"],
    starters: [
      { hi: "Tum peele kyun ho rahe ho?", en: "Why are you turning yellow?", hd: "तुम पीले क्यों हो रहे हो?" },
      { hi: "Tumhe banane mein kitne log lage?", en: "How many people built you?", hd: "तुम्हें बनाने में कितने लोग लगे?" },
      { hi: "Raat mein kaise dikhte ho?", en: "How do you look at night?", hd: "रात में कैसे दिखते हो?" },
    ],
  },
];

export function yearsOf(c: Character, lang: "hi" | "en" | "hd") {
  return c.yearsL ? c.yearsL[lang] : c.years;
}

export function characterById(id: string) {
  return CHARACTERS.find((c) => c.id === id);
}

// Chat ke member ka naam (jaise "Newton") -> character
export function characterForMember(name: string) {
  const n = name.toLowerCase().replace(/[^a-z\s-]/g, "").trim();
  if (!n) return undefined;
  return CHARACTERS.find((c) => c.aliases.some((a) => n === a || n.startsWith(`${a} `) || n.endsWith(` ${a}`)));
}
