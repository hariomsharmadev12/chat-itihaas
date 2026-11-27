import { ImageResponse } from "next/og";
import { memberOf, stripEmoji } from "@/lib/chats";
import { getChatBySlug } from "@/lib/store";
import { siteUrl } from "@/lib/site";

// 📸 Insta story / WhatsApp status size ki image (1080x1920).
// Neeche link hai, taaki log story dekh ke site pe aayein.
const W = 1080;
const H = 1920;

export async function GET(_req: Request, ctx: RouteContext<"/chat/[slug]/story">) {
  const { slug } = await ctx.params;
  const chat = await getChatBySlug(slug);
  if (!chat) return new Response("Chat nahi mila", { status: 404 });

  // Story mein sirf pehle ~9 lines (baaki ka suspense: "aage kya hua?")
  const lines = chat.lines.filter((l) => l.kind === "msg" || l.kind === "system").slice(0, 9);
  const site = siteUrl().replace(/^https?:\/\//, "");
  const by = chat.author ? `@${chat.author}` : "Chat Itihaas";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "110px 70px 90px",
          background: "linear-gradient(180deg, #1c1028 0%, #2a1220 55%, #6a2420 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              background: chat.cover,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 800,
            }}
          >
            {chat.members[0].short}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}>{stripEmoji(chat.group)}</div>
            <div style={{ fontSize: 30, color: "#bfae9c", marginTop: 6 }}>
              {`${chat.era} · ${chat.members.length} members · by ${by}`}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 50,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            background: "#f3ebe1",
            borderRadius: 48,
            padding: 40,
            overflow: "hidden",
          }}
        >
          {lines.map((l, i) => {
            if (l.kind === "system")
              return (
                <div key={i} style={{ alignSelf: "center", background: "#e6d9c8", color: "#3a4664", borderRadius: 999, padding: "10px 26px", fontSize: 26 }}>
                  {stripEmoji(l.text)}
                </div>
              );
            if (l.kind !== "msg") return null;
            const m = memberOf(chat, l.from);
            return (
              <div
                key={i}
                style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", maxWidth: "88%", background: "#ffffff", borderRadius: 30, padding: "18px 28px" }}
              >
                <div style={{ color: m.color, fontSize: 26, fontWeight: 700 }}>{m.name}</div>
                <div style={{ color: "#1d1420", fontSize: 36, lineHeight: 1.3 }}>{stripEmoji(l.text)}</div>
              </div>
            );
          })}
          <div style={{ marginTop: "auto", alignSelf: "center", color: "#6e5f66", fontSize: 30, fontWeight: 700 }}>Aage kya hua?</div>
        </div>

        <div style={{ marginTop: 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", background: "#ffa41b", color: "#1d1420", borderRadius: 999, padding: "22px 48px", fontSize: 38, fontWeight: 800 }}>
            Poora chat padho
          </div>
          <div style={{ fontSize: 32, color: "#f2b544", fontWeight: 700 }}>{`${site}/chat/${chat.slug}`}</div>
        </div>
      </div>
    ),
    { width: W, height: H },
  );
}
