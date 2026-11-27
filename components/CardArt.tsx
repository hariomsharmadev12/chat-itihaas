import type { Chat } from "@/lib/chats";

// Har chat card ka illustration: chat ke rang + group ka emoji + taare/roshni.
// AI ke naye chats ke liye bhi apne aap ban jaata hai.
function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export default function CardArt({ chat }: { chat: Chat }) {
  const h = hash(chat.slug);
  const emoji = [...chat.group].filter((ch) => /\p{Extended_Pictographic}/u.test(ch)).join("").slice(0, 4) || "💬";
  const stars = Array.from({ length: 7 }, (_, i) => ({
    x: (h >> (i * 2)) % 190,
    y: ((h >> (i * 3)) % 90) + 6,
    r: 0.8 + ((h >> i) % 3) * 0.5,
  }));
  const glowX = 40 + (h % 120);

  return (
    <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 200 214" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`bg-${chat.slug}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={chat.cover} />
          <stop offset=".75" stopColor="#2a1320" />
          <stop offset="1" stopColor="#120c16" />
        </linearGradient>
        <radialGradient id={`gl-${chat.slug}`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${glowX} 60) scale(110)`}>
          <stop offset="0" stopColor="#ffd36d" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffd36d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="214" fill={`url(#bg-${chat.slug})`} />
      <rect width="200" height="214" fill={`url(#gl-${chat.slug})`} />
      {stars.map((s, i) => (
        <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.3}s` }} cx={s.x + 5} cy={s.y} r={s.r} fill="#fff" />
      ))}
      <text x="100" y="64" textAnchor="middle" fontFamily="Rozha One, serif" fontSize="44" fill="#fff" opacity=".1">
        {chat.era}
      </text>
      <circle cx="100" cy="100" r="46" fill="none" stroke="#f2b544" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="4 6" />
      <text x="100" y="118" textAnchor="middle" fontSize="48">
        {emoji}
      </text>
    </svg>
  );
}
