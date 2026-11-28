import { ImageResponse } from "next/og";
import { memberOf, seedChats, stripEmoji } from "@/lib/chats";
import { Brand, ogLogo, HEAD, OG_SIZE, OgBubble, OgFrame, Pill, clip, ogOptions } from "@/lib/og";
import { getAllChats, getChatBySlug } from "@/lib/store";

// Jab koi chat ka link WhatsApp/Insta pe bhejta hai, toh yahi image preview mein dikhti hai
export const alt = "A funny history group chat on Chat Itihaas";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getAllChats()).map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chat = (await getChatBySlug(slug)) ?? seedChats[0];
  const preview = chat.lines.filter((l) => l.kind === "msg").slice(0, 3);

  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 470, paddingRight: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <Brand logo={await ogLogo()} />
            <div style={{ color: "#ffffff", fontSize: 56, ...HEAD, lineHeight: 1.05 }}>{clip(stripEmoji(chat.group), 48)}</div>
            <div style={{ color: "#e7d8c6", fontSize: 28, lineHeight: 1.3 }}>{clip(stripEmoji(chat.hook), 90)}</div>
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ display: "flex", background: "rgba(255,255,255,0.12)", color: "#f3e3cc", fontSize: 22, fontWeight: 600, padding: "6px 16px", borderRadius: 999 }}>{chat.era}</div>
              <div style={{ display: "flex", background: "rgba(242,181,68,0.2)", color: "#f2b544", fontSize: 22, fontWeight: 600, padding: "6px 16px", borderRadius: 999 }}>{chat.category}</div>
            </div>
          </div>
          <Pill>Read the full chat</Pill>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#f3ebe1", borderRadius: 32, overflow: "hidden", border: "6px solid #2a1d2c" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#1d1420", padding: "16px 22px" }}>
            <div style={{ width: 46, height: 46, borderRadius: 999, background: chat.cover, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 20, fontWeight: 600 }}>
              {chat.members[0]?.short ?? "CI"}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ color: "#fff", fontSize: 24, fontWeight: 600 }}>{clip(stripEmoji(chat.group), 30)}</div>
              <div style={{ color: "#c9d2e6", fontSize: 18 }}>{clip(chat.members.map((m) => m.name).join(", "), 40)}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: 24, gap: 14, justifyContent: "center" }}>
            {preview.map((l, i) => {
              if (l.kind !== "msg") return null;
              const m = memberOf(chat, l.from);
              return <OgBubble key={i} who={m.name} color={m.color} text={clip(stripEmoji(l.text), 70)} />;
            })}
            <div style={{ display: "flex", alignSelf: "center", color: "#6e5f66", fontSize: 21, marginTop: 6 }}>A real fact at the end</div>
          </div>
        </div>
      </OgFrame>
    ),
    await ogOptions(),
  );
}
