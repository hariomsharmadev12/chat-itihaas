# Chat Itihaas 💬📜

**Itihaas, par group chat mein 😂**
Itihaas aur science ke asli kisse, funny group chats ki shakal mein.

## Chalao (apne computer pe)

Node.js 20 ya usse naya chahiye.

```bash
npm install
npm run dev
```

Phir browser mein kholo: http://localhost:3000
Phone pe dekhna ho toh same Wi-Fi pe `http://<computer-ka-IP>:3000` kholo.

## Kya-kya bana hai

| Page | Kya karta hai |
|---|---|
| `/` | Home: Trending circles, Aaj ka special, category filter ke saath saare chats |
| `/chat/[slug]` | Chat WhatsApp ki tarah ek-ek message karke chalta hai ("typing..." ke saath), phir Asli Fact, reactions, share, agla chat |
| `/swipe` | Reels jaisa feed, upar swipe karo toh agla chat |
| `/banao` | "Khud ka chat banao" (jald aa raha hai) |
| `/chat/[slug]/opengraph-image` | Link share karne pe WhatsApp/Insta mein dikhne wali image (apne aap banti hai) |
| `/manifest.webmanifest` | Phone pe "Add to Home screen" karke app jaisa chalta hai |

## Naya chat kaise jodein

`lib/chats.ts` kholo aur `chats` list mein ek naya object daalo. Line 4 type ki hoti hai:

- `{ kind: "msg", from: "Newton", text: "..." }`: normal message
- `{ kind: "system", text: "Rahul left the group" }`: beech wali grey line
- `{ kind: "typing", from: "Romans" }`: "typing…" wala joke
- `{ kind: "time", text: "1.5 saal baad" }`: time jump

`from` ka naam `members` mein hona chahiye (rang wahin se aata hai). Har chat ke saath `fact` mein sach aur source zaroor do.

## Rang aur fonts

`app/globals.css` ke `@theme` mein: navy `ink`, narangi `saffron`, waghaira. Wahan badlo toh poori site badal jaayegi.

## Internet pe daalo (Vercel)

1. Code GitHub pe daalo
2. vercel.com pe "Import Project", aur ye repo chuno
3. Environment variable `NEXT_PUBLIC_SITE_URL` = tumhari site ka link (jaise `https://chatitihaas.com`). Iske bina share wali image ka link galat banega.

Note: Vercel ka free (Hobby) plan non-commercial kaam ke liye hai. Kamaai shuru ho toh Pro lena.

## 🏭 AI factory: roz apne aap naye chats

```
Topic finder (Wikipedia "On this day" / Google Trends)
  -> Editor AI (funny + safe topics chuno, dukh wali khabar chhodo)
  -> Writer AI (chat likho, sirf source ke sach se)
  -> Fact checker AI -> Safety checker AI
  -> green: publish | yellow: tumhari approval | red / galat fact: reject
```

### Setup (ek baar)

1. **Supabase:** supabase.com pe free project banao. SQL Editor mein `supabase/schema.sql` paste karke Run karo.
2. **Groq:** console.groq.com pe free API key banao.
3. `.env.example` ko copy karke `.env.local` banao aur keys bharo.
4. `npm run dev`, phir browser mein kholo:
   - `http://localhost:3000/api/factory/history?dry=1`: itihaas ke chats bana ke dikhayega, save nahi karega
   - `http://localhost:3000/api/factory/trending?dry=1`: abhi ke trending topics pe chats
   - `?dry=1` hata doge toh database mein save honge aur site pe aa jaayenge
5. **Vercel:** saari env variables Vercel project settings mein bhi daalo. `vercel.json` ki wajah se factory roz apne aap chalegi (history: subah 6 baje IST, trending: dopahar 12 baje IST).

### Approval kaise karein

Supabase > Table Editor > `chats` mein `status = pending` wali rows dekho. Theek lage toh `published` kar do, aur 1-2 minute mein site pe aa jaayega. `review` column mein fact checker aur safety checker ki report hai.
`AUTO_PUBLISH_TRENDING=true` karoge toh green wale trending chats bina approval ke publish honge.

### Trending zyada baar chalana ho

Vercel ka free plan cron sirf din mein ek baar chalata hai. Zyada baar ke liye cron-job.org (free) pe har 3 ghante ka job banao:
URL `https://<tumhari-site>/api/factory/trending`, header `Authorization: Bearer <CRON_SECRET>`.

## 👥 Users ke chats, Reels feed, Challenge, Top

**Ek baar ka setup:** Supabase > SQL Editor mein `supabase/schema-v2.sql` paste karke **Run** dabao (pehle wala `schema.sql` chal chuka ho).
Isse users ke naam, likes, reports aur AI ki daily limit ki tables ban jaati hain. Dobara chalane se kuch nahi bigdega.

- **/swipe**: Reels jaisa feed. Logon ke chats aur AI ke chats mix mein. Tap = agla message, dabake rakho = pause,
  double tap = ❤️, Speed button = 1x / 1.5x / 2x. Laptop pe: ↑ ↓ chat badlo, Space = pause, L = like.
- **/banao**: Khud likho (WhatsApp jaisa editor) ya AI se likhwao. Login nahi, bas ek @naam (browser cookie yaad rakhti hai).
  Post pe koi AI check nahi: bas gaali / gande shabd ka filter (`lib/badwords.ts`). Saaf chat turant live.
- **Remix**: har chat pe 🔁 button. `/banao?remix=slug` original chat se shuru karta hai.
- **📸 Story image**: `/chat/<slug>/story` = 1080x1920 image, Insta story / WhatsApp status ke liye.
- **🎯 /challenge**: roz ek topic (`lib/challenges.ts` mein list). Raat 12 baje tak sabse zyada ❤️ wala kal ka winner.
- **👑 /top**: is hafte ke top creators aur chats. **/u/naam**: creator ka profile. **/saved**: 🔖 kiye hue chats.

**User ka chat approve karna:** Table Editor > chats > `kind = user`, `status = pending`. `review` column mein AI ki wajah dikhegi.
**Report:** 3 alag log (`REPORT_HIDE_AT`) report karein toh chat apne aap `pending` ho jaata hai.

**Profile + Follow (v3):** Supabase > SQL Editor mein `supabase/schema-v3.sql` bhi ek baar chalao.
- **/profile**: mera Insta jaisa profile. Edit profile (emoji avatar, rang, bio), tabs: Chats, Remix, Challenge, Saved, Liked, Activity (kisne like/follow/remix kiya).
- **/u/naam**: kisi ka bhi profile. Follow button, followers/following list, badges (👑 challenge winner, 🔥 100+ likes, 🔁 remix...).
- Grid ka chat dabao toh us creator ke saare chats Reels mein (`/swipe?u=naam&c=slug`). Reels mein @naam ke saath avatar + Follow.

**Do hisse + Comments (v4):** Supabase > SQL Editor mein `supabase/schema-v4.sql` bhi ek baar chalao (comments ke liye).
- **Home**: sabse upar "📜 Aaj ka Asli Fact", phir do raaste: **📜 Facts** (`/facts`: AI + hamare chats) aur **👥 Logon ke** (`/log`: users ke chats, stories, Trending/Naye).
- Reels dono ke alag: `/swipe?mode=facts` aur `/swipe?mode=log`. Sirf `/swipe` = dono mix.
- **💬 Comments**: Reels mein 💬 button, chat page pe neeche. @naam chahiye, gaali filter laga hai. Apna comment ya apne chat pe kisi ka bhi comment hata sakte ho.

**🌐 English + Home slider (v5):** Supabase > SQL Editor mein `supabase/schema-v5.sql` bhi chalao (English translations save karne ke liye).
- Sidebar (laptop) ya upar right (phone) pe **Hinglish / English** toggle. Buttons, menu, headings turant English.
- Chats: English chuni ho aur chat abhi translate nahi hua, toh khulte hi AI (Groq) translate karta hai aur save karta hai (agli baar seedha).
- `/api/translate` roz 15 chats ko English + हिंदी mein translate karta hai (Vercel Cron). Purane saare chats ek saath: `http://localhost:3000/api/translate?count=40` 5-6 baar kholo.
- Home pe sabse upar slider: Aaj ka Asli Fact + app ke features (har 7 second, swipe / tir / dots).

**v6: Streak, video, collab, series, exam, Hindi, admin:** Supabase > SQL Editor mein `supabase/schema-v6.sql` chalao. `.env.local` mein `ADMIN_PASSWORD=` (8+ akshar) daalo.
- 🔥 **Streak**: roz chat padho, streak badhe (sidebar / upar). ☀️ **Aaj ke 3**: home pe roz 3 chats.
- 🔔 **Laal dot**: Profile tab pe jab naya like / follow / comment / @tag aaye.
- 🎬 **Video**: chat ka 9:16 video (Share menu / chat ke end mein), Reels / Shorts / Status ke liye.
- 🎭 **Main kaunsa character?**: chat ke end mein. 📣 **@tag**: comment mein @naam likho, unhe notification.
- 💾 **Drafts** + ⏰ **Schedule** (Chat Banao). 🤝 **Collab**: "Dost ke saath milke likho", link bhejo, dono ek chat likho.
- 🥉🥈🥇 **Creator levels** (likes / followers se), Gold walon ke chats feed mein upar.
- 📺 **Series** (`/series`): ek topic ke chats episode by episode. 📖 **Exam mode** (`/exam`): Class 10 + UPSC.
  Factory: `/api/factory/exam?count=2` (roz cron). Topics `lib/syllabus.ts` mein.
- 🌐 **हिंदी**: bhasha mein teesra option. Chats AI se Devanagari mein translate hote hain.

**v7: Recovery code, Baat karo, Aaj ke din, Timeline, Notification, SEO:** Supabase > SQL Editor mein `supabase/schema-v7.sql` chalao. `.env.local` mein VAPID keys daalo (`npx web-push generate-vapid-keys`, poora tareeka `DEPLOY.md` mein).
- 🔑 **Recovery code**: Profile pe "Recovery code banao". Naye phone pe Profile > "Pehle se account hai?" > code daalo, account wapas.
- 💬 **Baat karo** (`/baat`): Newton, Einstein, Shah Jahan, Pluto, T-Rex... se AI chat. Din mein `TALK_PER_DAY` (40) message. Kirdaar `lib/characters.ts` mein.
- 📅 **Aaj ke din**: home pe Wikipedia "On this day" (India wale kisse pehle), har kisse se "Chat banao".
- 🕰️ **Timeline** (`/timeline`): saare Facts chats saal ke hisaab se, category filter ke saath.
- 🔔 **Roz ka notification**: shaam 6 baje "Aaj ka Asli Fact" (`/api/push/send`, Vercel Cron). Profile > Edit profile mein on/off.
- 🔎 **Google + WhatsApp**: `sitemap.xml`, `robots.txt`, har chat / profile / kirdaar ki preview image.
- 🚀 **Live karna**: `DEPLOY.md` padho.
- 🛡️ **Admin** (`/admin`): pending chats publish karo, reported chats, comments hatao.

## Aage kya banana hai

- [x] Supabase database
- [x] AI factory: roz naye chats + fact check + safety check
- [ ] Approval Telegram bot se (abhi Supabase dashboard se)
- [ ] "Banao" page: AI se khud ka chat
- [ ] Users ke posts + Report button
- [ ] Streak + notifications
