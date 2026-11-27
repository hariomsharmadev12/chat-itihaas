// 🎯 Aaj ka challenge: roz ek naya topic, sab log us pe chat banate hain.
// Naya topic jodna ho toh bas is list mein ek line add karo.

export type Challenge = { day: string; title: string; hint: string; titleEn: string; titleHd: string };

const LIST: [string, string, string][] = [
  ["Agar Taj Mahal ka WhatsApp group hota", "Shah Jahan, Mumtaz, Yamuna, Tourists, Pigeons", "If the Taj Mahal had a WhatsApp group"],
  ["Dinosaurs ka group, asteroid aane se 5 minute pehle", "T-Rex, Asteroid, Chhipkali, Mosquito", "The dinosaur group, 5 minutes before the asteroid"],
  ["Solar system ka family group", "Sun, Earth, Mars, Saturn ke rings, Pluto", "The solar system family group"],
  ["Zero ki invention ke baad Numbers ka group", "Zero, One, Nine, Roman Numerals", "The Numbers group after zero was invented"],
  ["Wi-Fi password maangne wala padosi, 1990 mein", "Modem, Landline, Padosi, Dial-up awaaz", "Neighbour asking for the Wi-Fi password, in 1990"],
  ["Gravity ne Newton ko seb kyu maara", "Seb, Ped, Gravity, Newton", "Why gravity hit Newton with an apple"],
  ["Planets ka gossip group: Earth pe insaan aa gaye", "Earth, Mars, Venus, Moon", "Planets' gossip group: humans arrived on Earth"],
  ["Ghar ke appliances ka group, light jaane ke baad", "Fridge, AC, Inverter, Mosquito Bat", "Home appliances group after a power cut"],
  ["Alphabet ka group: Q ko U ke bina koi nahi poochta", "A, Q, U, Z, X", "The alphabet group: nobody asks Q without U"],
  ["Indian Railways ka group: train late kyu hai", "Train, Platform, Chai Wala, Signal", "Indian Railways group: why is the train late"],
  ["Cricket equipment ka group, World Cup final se pehle", "Ball, Bat, Pitch, Stumps, Baarish", "Cricket kit group before the World Cup final"],
  ["Mobile phone ke apps ka group, 1% battery pe", "Battery, Instagram, Calculator, Charger", "Phone apps group at 1% battery"],
  ["Mughal-e-Azam ke time ka Netflix", "Talkies, Ticket, Popcorn, Projector", "Netflix in the time of Mughal-e-Azam"],
  ["Dabba-walas ka group, galat tiffin pahunch gaya", "Dabba, Train, Office, Biryani", "Dabbawalas' group: the wrong tiffin arrived"],
  ["Elements ka group: Gold ko attitude hai", "Gold, Oxygen, Helium, Iron", "Elements group: Gold has an attitude"],
  ["Pyramids ke construction workers ka group", "Pharaoh, Patthar, Oont, Engineer", "Pyramid construction workers' group"],
  ["Moon landing 1969: Moon ka reaction", "Moon, Apollo 11, Earth, Jhanda", "Moon landing 1969: the Moon reacts"],
  ["Rangoli ke colours ka group, Diwali se ek raat pehle", "Laal, Peela, Hara, Mummy", "Rangoli colours group, the night before Diwali"],
  ["Exam hall ke stationery ka group", "Pen, Eraser, Scale, Calculator", "Exam hall stationery group"],
  ["Dinosaur se chicken tak: evolution ka group", "T-Rex, Chicken, Evolution, KFC", "From dinosaur to chicken: the evolution group"],
  ["Calendar ke mahino ka group: February chhota kyu", "January, February, Julius Caesar, Leap Year", "Months group: why is February so short"],
  ["Monsoon ka group, Mumbai mein", "Baadal, Local Train, Chhata, Pakode", "Monsoon group, in Mumbai"],
  ["Volcano ka group: Pompeii wale din", "Vesuvius, Romans, Lava, Bread", "Volcano group: the day of Pompeii"],
  ["Ludo ki goti ka group", "Laal goti, Saanp, Seedhi, Dice", "Ludo pieces group"],
  ["Chai vs Coffee ka group", "Chai, Coffee, Biscuit, Office", "Chai vs Coffee group"],
  ["Ocean ke creatures ka group: Titanic aaya", "Iceberg, Titanic, Whale, Octopus", "Ocean creatures group: the Titanic arrived"],
  ["Shakespeare ke characters ka group", "Romeo, Juliet, Hamlet, Kaalpanik Skull", "Shakespeare characters group"],
  ["Ice Age ka group: sab thand se pareshaan", "Mammoth, Aag, Caveman, Barf", "Ice Age group: everyone is freezing"],
  ["Inventions ka group: Bulb ne Mombatti ko nikala", "Bulb, Mombatti, Edison, Lantern", "Inventions group: the bulb kicked out the candle"],
  ["Desi shaadi ke khaane ka group", "Paneer, Gulab Jamun, Salad, Uncle", "Desi wedding food group"],
];

// हिंदी titles, upar wali list ke hi order mein
const HD_TITLES = [
  "अगर ताजमहल का WhatsApp ग्रुप होता",
  "डायनासोर का ग्रुप, एस्टेरॉयड आने से 5 मिनट पहले",
  "सौरमंडल का फ़ैमिली ग्रुप",
  "शून्य की खोज के बाद अंकों का ग्रुप",
  "Wi-Fi पासवर्ड माँगने वाला पड़ोसी, 1990 में",
  "गुरुत्वाकर्षण ने न्यूटन को सेब क्यों मारा",
  "ग्रहों का गपशप ग्रुप: धरती पर इंसान आ गए",
  "घर के उपकरणों का ग्रुप, बिजली जाने के बाद",
  "वर्णमाला का ग्रुप: U के बिना Q को कोई नहीं पूछता",
  "भारतीय रेल का ग्रुप: ट्रेन लेट क्यों है",
  "क्रिकेट के सामान का ग्रुप, वर्ल्ड कप फ़ाइनल से पहले",
  "फ़ोन के ऐप्स का ग्रुप, 1% बैटरी पर",
  "मुग़ल-ए-आज़म के ज़माने का नेटफ़्लिक्स",
  "डब्बावालों का ग्रुप, ग़लत टिफ़िन पहुँच गया",
  "तत्वों का ग्रुप: सोने को घमंड है",
  "पिरामिड बनाने वाले मज़दूरों का ग्रुप",
  "चाँद पर उतरना 1969: चाँद की प्रतिक्रिया",
  "रंगोली के रंगों का ग्रुप, दिवाली से एक रात पहले",
  "परीक्षा हॉल की स्टेशनरी का ग्रुप",
  "डायनासोर से मुर्गी तक: विकास का ग्रुप",
  "कैलेंडर के महीनों का ग्रुप: फ़रवरी छोटा क्यों",
  "मानसून का ग्रुप, मुंबई में",
  "ज्वालामुखी का ग्रुप: पोम्पेई वाला दिन",
  "लूडो की गोटियों का ग्रुप",
  "चाय बनाम कॉफ़ी का ग्रुप",
  "समुद्री जीवों का ग्रुप: टाइटैनिक आया",
  "शेक्सपियर के किरदारों का ग्रुप",
  "हिमयुग का ग्रुप: सब ठंड से परेशान",
  "आविष्कारों का ग्रुप: बल्ब ने मोमबत्ती को निकाला",
  "देसी शादी के खाने का ग्रुप",
];

export function challengeFor(day: string): Challenge {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  const i = ((n % LIST.length) + LIST.length) % LIST.length;
  const [title, hint, titleEn] = LIST[i];
  return { day, title, hint, titleEn, titleHd: HD_TITLES[i] ?? title };
}
