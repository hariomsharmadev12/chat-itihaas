# 🚀 Chat Itihaas ko live karna (Vercel, free)

Isme lagbhag 20 minute lagenge. Ek baar ho gaya, toh aage se bas "Push" dabao aur site apne aap update.

## 0. Pehle ye 2 kaam (apne laptop pe)

1. **Supabase > SQL Editor** mein `supabase/schema-v7.sql` chalao. (v4, v5, v6 pehle nahi chalaye toh wo bhi.)
2. **Notification keys banao.** VS Code ka terminal kholo (project folder mein) aur chalao:

   ```
   npx web-push generate-vapid-keys
   ```

   Jo do keys aayengi, `.env.local` mein aise daalo:

   ```
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=<Public Key>
   VAPID_PRIVATE_KEY=<Private Key>
   ```

   Private key secret hai: kisi ko mat dikhana, chat mein bhi paste mat karna.

## 1. Code GitHub pe daalo (GitHub Desktop se, sabse aasaan)

1. https://desktop.github.com se **GitHub Desktop** install karo aur GitHub account se login karo.
2. **File > Add local repository** > `D:\chat-itihaas` chuno.
   "This directory does not appear to be a Git repository" aaye toh **create a repository** dabao > **Create repository**.
3. Upar **Publish repository** dabao. **"Keep this code private"** tick rehne do > **Publish**.

`.env.local` GitHub pe nahi jaata (`.gitignore` mein hai), toh tumhari keys safe hain.
Publish se pehle left side ki list mein dekh lo: `.env.local` wahan nahi dikhna chahiye.

## 2. Vercel pe site banao

1. https://vercel.com > **Sign up with GitHub**. (Hobby = free plan chuno.)
2. **Add New… > Project** > `chat-itihaas` ke saamne **Import**.
3. **Environment Variables** kholo. `.env.local` ki saari lines copy karke pehle box mein paste karo (Vercel khud alag kar deta hai). Bas ye dhyaan rakho:
   - `NEXT_PUBLIC_SITE_URL` wali line **hata do** (Vercel apna link khud laga dega). Apna domain lo toh baad mein `https://tumhara-domain.com` daal dena.
   - `CRON_SECRET` mein ek lamba random password hona chahiye (roz ke AI chats + notification isi se chalte hain).
   - `ADMIN_PASSWORD` bhi daalo (8+ akshar).
4. **Deploy** dabao. 2–3 minute mein link milega, jaise `https://chat-itihaas.vercel.app`.

## 3. Check karo

- Site kholo, phone pe bhi. Profile banao, ek chat post karo.
- Profile > **Recovery code banao** chal raha hai?
- 🔔 Notification: phone pe Profile > Edit profile > "Roz yaad dilao" on karo.
  iPhone pe pehle Safari mein **Share > Add to Home Screen**, phir wahan se app kholke on karo.
- Kisi chat ka link WhatsApp pe bhejo: photo wala preview aana chahiye.

## 4. Google pe laana

1. https://search.google.com/search-console > **Add property** > apna Vercel link.
2. Verify (HTML tag wala tareeka: jo tag de, wo mujhe batao, main laga dunga).
3. **Sitemaps** > `sitemap.xml` likho > **Submit**. Google 1–2 hafte mein pages dikhana shuru karta hai.

## Roz apne aap kya chalta hai (vercel.json)

| Kab (India time) | Kya |
| --- | --- |
| 6:00 am | Itihaas ke naye AI chats |
| 8:00 am | Exam mode ke 2 chats |
| 8:30 am | Naye chats ka English translation |
| 12:00 pm | Trending topics ke chats |
| 6:00 pm | 🔔 Sabko "Aaj ka Asli Fact" notification |

Free plan pe ye time 1 ghante tak aage-peeche ho sakta hai.

## Aage se update kaise karein

Main laptop pe code badlunga > GitHub Desktop kholo > neeche summary mein kuch bhi likho (jaise "naye features") > **Commit to main** > **Push origin**. Vercel 2 minute mein nayi site laga deta hai.
