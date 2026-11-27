// 📖 Exam mode: Class 10 (CBSE) aur UPSC ke topics. AI factory roz inme se kuch pe chat banati hai.
// Naya topic jodna ho toh list mein ek line daalo: [id, board, subject, title, Wikipedia page ka naam]

export type ExamTopic = { id: string; board: "Class 10" | "UPSC"; subject: string; title: string; wiki: string };

const T: [string, ExamTopic["board"], string, string, string][] = [
  // Class 10: Science
  ["c10-chem-reactions", "Class 10", "Science", "Chemical Reactions and Equations", "Chemical_reaction"],
  ["c10-acids", "Class 10", "Science", "Acids, Bases and Salts", "PH"],
  ["c10-metals", "Class 10", "Science", "Metals and Non-metals", "Metal"],
  ["c10-carbon", "Class 10", "Science", "Carbon and its Compounds", "Organic_compound"],
  ["c10-life", "Class 10", "Science", "Life Processes (Photosynthesis)", "Photosynthesis"],
  ["c10-control", "Class 10", "Science", "Control and Coordination (Nervous System)", "Nervous_system"],
  ["c10-heredity", "Class 10", "Science", "Heredity (Mendel's Laws)", "Mendelian_inheritance"],
  ["c10-light", "Class 10", "Science", "Light: Reflection and Refraction", "Refraction"],
  ["c10-eye", "Class 10", "Science", "The Human Eye", "Human_eye"],
  ["c10-electricity", "Class 10", "Science", "Electricity (Ohm's Law)", "Ohm's_law"],
  ["c10-magnet", "Class 10", "Science", "Magnetic Effects of Electric Current", "Electromagnetism"],
  // Class 10: History / Geography
  ["c10-europe-nationalism", "Class 10", "History", "Rise of Nationalism in Europe", "Nationalism"],
  ["c10-global-world", "Class 10", "History", "The Making of a Global World (Silk Route)", "Silk_Road"],
  ["c10-print", "Class 10", "History", "Print Culture (Gutenberg Press)", "Printing_press"],
  ["c10-resources", "Class 10", "Geography", "Water Resources and Dams", "Dam"],
  ["c10-agriculture", "Class 10", "Geography", "Agriculture in India (Rabi and Kharif)", "Agriculture_in_India"],
  ["c10-minerals", "Class 10", "Geography", "Minerals and Energy Resources", "Mineral"],
  // UPSC: History
  ["upsc-indus", "UPSC", "Ancient History", "Indus Valley Civilisation", "Indus_Valley_Civilisation"],
  ["upsc-maurya", "UPSC", "Ancient History", "Maurya Empire (Ashoka)", "Maurya_Empire"],
  ["upsc-gupta", "UPSC", "Ancient History", "Gupta Empire (Golden Age)", "Gupta_Empire"],
  ["upsc-chola", "UPSC", "Medieval History", "Chola Dynasty (Navy)", "Chola_dynasty"],
  ["upsc-mughal", "UPSC", "Medieval History", "Mughal Empire (Akbar)", "Mughal_Empire"],
  ["upsc-1857", "UPSC", "Modern History", "Revolt of 1857", "Indian_Rebellion_of_1857"],
  ["upsc-dandi", "UPSC", "Modern History", "Salt Satyagraha (Dandi March)", "Salt_March"],
  ["upsc-quit-india", "UPSC", "Modern History", "Quit India Movement 1942", "Quit_India_Movement"],
  ["upsc-constitution", "UPSC", "Polity", "Making of the Indian Constitution", "Constituent_Assembly_of_India"],
  // UPSC: Geography / Science
  ["upsc-monsoon", "UPSC", "Geography", "Indian Monsoon", "Monsoon_of_South_Asia"],
  ["upsc-himalaya", "UPSC", "Geography", "Formation of the Himalayas", "Himalayas"],
  ["upsc-western-ghats", "UPSC", "Geography", "Western Ghats Biodiversity", "Western_Ghats"],
  ["upsc-green-revolution", "UPSC", "Economy", "Green Revolution in India", "Green_Revolution_in_India"],
  ["upsc-chandrayaan", "UPSC", "Science & Tech", "Chandrayaan Missions (ISRO)", "Chandrayaan_programme"],
];

export const SYLLABUS: ExamTopic[] = T.map(([id, board, subject, title, wiki]) => ({ id, board, subject, title, wiki }));
export const BOARDS = ["Class 10", "UPSC"] as const;
