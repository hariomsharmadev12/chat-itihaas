// 🌐 Server / checks se aane wale messages (Hinglish mein likhe hain) -> [English, हिंदी]
// lib/i18n.ts > translateMsg isse chuni hui bhasha mein badalta hai.
export const MSG: Record<string, [string, string]> = {
  "Abhi database set nahi hai (SUPABASE keys .env.local mein daalo)": ["The database isn't set up yet", "अभी डेटाबेस सेट नहीं है"],
  "Database set nahi hai": ["The database isn't set up yet", "अभी डेटाबेस सेट नहीं है"],
  "Database setup adhoora hai: Supabase > SQL Editor mein supabase folder ki saari schema files (v2 se v7 tak) chalao": [
    "Database setup is incomplete: run all schema files (v2 to v7) in Supabase > SQL Editor",
    "डेटाबेस सेटअप अधूरा है: Supabase > SQL Editor में सारी schema फ़ाइलें (v2 से v7) चलाओ",
  ],
  "Comments abhi set nahi hain: Supabase > SQL Editor mein schema-v4.sql chalao": ["Comments aren't set up yet: run schema-v4.sql in Supabase", "कमेंट अभी सेट नहीं हैं: Supabase में schema-v4.sql चलाओ"],
  "Collab ke liye Supabase > SQL Editor mein schema-v6.sql chalao": ["For collab, run schema-v6.sql in Supabase", "कोलैब के लिए Supabase में schema-v6.sql चलाओ"],
  "Iske liye Supabase > SQL Editor mein schema-v7.sql chalao": ["For this, run schema-v7.sql in Supabase", "इसके लिए Supabase में schema-v7.sql चलाओ"],

  // Naam / profile
  "3-20 akshar: a-z, 0-9 ya _ (space nahi)": ["3-20 characters: a-z, 0-9 or _ (no spaces)", "3-20 अक्षर: a-z, 0-9 या _ (स्पेस नहीं)"],
  "Ye naam nahi le sakte": ["You can't use this name", "ये नाम नहीं ले सकते"],
  "Thoda tameez wala naam rakho 😅": ["Pick a politer name 😅", "थोड़ा तमीज़ वाला नाम रखो 😅"],
  "Naam save nahi hua, thodi der baad try karo": ["Couldn't save the name, try again in a bit", "नाम सेव नहीं हुआ, थोड़ी देर बाद कोशिश करो"],
  "Pehle apna @naam chuno": ["Pick your @name first", "पहले अपना @नाम चुनो"],
  "Pehle apna @naam banao": ["Create your @name first", "पहले अपना @नाम बनाओ"],
  "Bio mein gaali nahi 😅": ["No abuse in the bio 😅", "बायो में गाली नहीं 😅"],
  "Bio mein phone, email ya link mat daalo": ["Don't put a phone, email or link in the bio", "बायो में फ़ोन, ईमेल या लिंक मत डालो"],
  "Save nahi hua, thodi der baad try karo": ["Couldn't save, try again in a bit", "सेव नहीं हुआ, थोड़ी देर बाद कोशिश करो"],
  "Save nahi hua": ["Couldn't save", "सेव नहीं हुआ"],

  // Chat banao
  "Group ka naam likho": ["Write a group name", "ग्रुप का नाम लिखो"],
  "Kam se kam 2 characters chahiye": ["You need at least 2 characters", "कम से कम 2 किरदार चाहिए"],
  "Kam se kam 3 messages likho": ["Write at least 3 messages", "कम से कम 3 मैसेज लिखो"],
  "Source link https:// se shuru hona chahiye": ["The source link must start with https://", "स्रोत लिंक https:// से शुरू होना चाहिए"],
  "Phone number ya email mat daalo (privacy)": ["Don't add phone numbers or emails (privacy)", "फ़ोन नंबर या ईमेल मत डालो (प्राइवेसी)"],
  "Phone number ya email mat daalo": ["Don't add phone numbers or emails", "फ़ोन नंबर या ईमेल मत डालो"],
  "Scene thoda detail mein likho (kam se kam ek line)": ["Describe the scene a bit more (at least one line)", "सीन थोड़ा विस्तार से लिखो (कम से कम एक लाइन)"],
  "Abhi bahut bheed hai, 1 minute baad try karo": ["It's busy right now, try again in a minute", "अभी बहुत भीड़ है, 1 मिनट बाद कोशिश करो"],
  "Post nahi hua, thodi der baad try karo": ["Couldn't post, try again in a bit", "पोस्ट नहीं हुई, थोड़ी देर बाद कोशिश करो"],
  "Schedule ka time 5 minute se 7 din ke beech rakho": ["Schedule it between 5 minutes and 7 days from now", "शेड्यूल का समय 5 मिनट से 7 दिन के बीच रखो"],
  "Chat bahut lamba ho gaya": ["The chat is too long", "चैट बहुत लंबी हो गई"],
  "Kuch gadbad hui, dobara try karo": ["Something went wrong, try again", "कुछ गड़बड़ हुई, दोबारा कोशिश करो"],

  // Like / follow / report
  "Galat chat": ["Invalid chat", "ग़लत चैट"],
  "Galat user": ["Invalid user", "ग़लत यूज़र"],
  "Like nahi hua, thodi der baad try karo": ["Couldn't like, try again in a bit", "लाइक नहीं हुआ, थोड़ी देर बाद कोशिश करो"],
  "Follow karne ke liye pehle apna @naam banao": ["Create your @name to follow people", "फ़ॉलो करने के लिए पहले अपना @नाम बनाओ"],
  "Khud ko follow nahi kar sakte 😄": ["You can't follow yourself 😄", "ख़ुद को फ़ॉलो नहीं कर सकते 😄"],
  "Follow nahi hua, thodi der baad try karo": ["Couldn't follow, try again in a bit", "फ़ॉलो नहीं हुआ, थोड़ी देर बाद कोशिश करो"],

  // Comments
  "Comment karne ke liye pehle apna @naam banao": ["Create your @name to comment", "कमेंट करने के लिए पहले अपना @नाम बनाओ"],
  "Kuch toh likho 😄": ["Write something 😄", "कुछ तो लिखो 😄"],
  "Aaj ke comments ho gaye, kal aur 🙏": ["That's enough comments for today, more tomorrow 🙏", "आज के कमेंट हो गए, कल और 🙏"],
  "Comment nahi hua, thodi der baad try karo": ["Couldn't comment, try again in a bit", "कमेंट नहीं हुआ, थोड़ी देर बाद कोशिश करो"],
  "Comments load nahi hue": ["Couldn't load comments", "कमेंट लोड नहीं हुए"],
  "Galat comment": ["Invalid comment", "ग़लत कमेंट"],
  "Comment nahi mila": ["Comment not found", "कमेंट नहीं मिला"],
  "Ye comment tum nahi hata sakte": ["You can't delete this comment", "ये कमेंट तुम नहीं हटा सकते"],
  "Delete nahi hua": ["Couldn't delete", "डिलीट नहीं हुआ"],

  // Collab
  "Galat collab link": ["Invalid collab link", "ग़लत कोलैब लिंक"],
  "Collab ke liye pehle apna @naam chuno": ["Pick your @name to collab", "कोलैब के लिए पहले अपना @नाम चुनो"],
  "Ye collab khatam ho gaya (shayad post ho chuka)": ["This collab has ended (maybe it was posted)", "ये कोलैब ख़त्म हो गया (शायद पोस्ट हो चुका)"],
  "Collab shuru nahi hua": ["Couldn't start the collab", "कोलैब शुरू नहीं हुआ"],
  "Collab load nahi hua": ["Couldn't load the collab", "कोलैब लोड नहीं हुआ"],
  "Collab nahi mila": ["Collab not found", "कोलैब नहीं मिला"],
  "Galat collab": ["Invalid collab", "ग़लत कोलैब"],

  // 🔑 Recovery
  "Code 12 akshar ka hota hai, jaise ABCD-EFGH-JKMN": ["The code has 12 characters, like ABCD-EFGH-JKMN", "कोड 12 अक्षर का होता है, जैसे ABCD-EFGH-JKMN"],
  "Aaj bahut koshish ho gayi. Kal try karo.": ["Too many tries today. Try again tomorrow.", "आज बहुत कोशिश हो गई। कल कोशिश करो।"],
  "Ye code galat hai. Dhyaan se dobara likho.": ["That code is wrong. Check it and try again.", "ये कोड ग़लत है। ध्यान से दोबारा लिखो।"],
  "Account wapas nahi aaya, thodi der baad try karo": ["Couldn't restore the account, try again in a bit", "अकाउंट वापस नहीं आया, थोड़ी देर बाद कोशिश करो"],
  "Code nahi bana, thodi der baad try karo": ["Couldn't make a code, try again in a bit", "कोड नहीं बना, थोड़ी देर बाद कोशिश करो"],

  // 🔔 Push
  "Galat subscription": ["Invalid subscription", "ग़लत सब्सक्रिप्शन"],
  "Save nahi hua (push)": ["Couldn't save", "सेव नहीं हुआ"],
  Error: ["Error", "गड़बड़"],

  // 🏅 Profile badges
  "Challenge winner": ["Challenge winner", "चैलेंज विजेता"],
  "100+ likes": ["100+ likes", "100+ लाइक"],
  "Rising star": ["Rising star", "उभरता सितारा"],
  "10+ chats": ["10+ chats", "10+ चैट"],
  "Naya creator": ["New creator", "नया क्रिएटर"],
  "Translation is busy, try again in a minute": ["Translation is busy, try again in a minute", "अनुवाद अभी व्यस्त है, 1 मिनट बाद कोशिश करो"],
};

// Jin messages mein naam / ginti hoti hai
export const MSG_PATTERNS: [RegExp, (...a: string[]) => string, (...a: string[]) => string][] = [
  [/^@(\S+) pehle se kisi ka hai, doosra try karo$/, (n) => `@${n} is taken, try another`, (n) => `@${n} पहले से किसी का है, दूसरा आज़माओ`],
  [/^Aaj ke (\d+) jaadu wale chats ho gaye\. Kal phir aana, ya khud likho ✍️$/, (n) => `You've used today's ${n} magic writes. Come back tomorrow, or write it yourself ✍️`, (n) => `आज की ${n} जादू वाली चैट हो गईं। कल फिर आना, या ख़ुद लिखो ✍️`],
  [/^Aaj ke (\d+) chats ho gaye\. Kal aur daalna 🙏$/, (n) => `That's today's ${n} chats. Post more tomorrow 🙏`, (n) => `आज की ${n} चैट हो गईं। कल और डालना 🙏`],
  [/^(\d+)x Challenge winner$/, (n) => `${n}x Challenge winner`, (n) => `${n} बार चैलेंज विजेता`],
  [/^(\d+) remix hue$/, (n) => `${n} remixes`, (n) => `${n} रीमिक्स बने`],
  [/^(Bronze|Silver|Gold) creator$/, (l) => `${l} creator`, (l) => `${({ Bronze: "ब्रॉन्ज़", Silver: "सिल्वर", Gold: "गोल्ड" } as Record<string, string>)[l]} क्रिएटर`],
  [/^Gande shabd hatao: (.+)$/, (w) => `Remove the bad words: ${w}`, (w) => `गंदे शब्द हटाओ: ${w}`],
  [/^Is collab mein pehle se @(\S+) aur @(\S+) hain$/, (a, b) => `@${a} and @${b} are already in this collab`, (a, b) => `इस कोलैब में पहले से @${a} और @${b} हैं`],
];
