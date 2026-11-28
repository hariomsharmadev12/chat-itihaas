import { ImageResponse } from "next/og";
import { CHARACTERS, characterById } from "@/lib/characters";
import { Brand, ogLogo, HEAD, OG_SIZE, OgBubble, OgFrame, Pill, ogOptions } from "@/lib/og";

export const alt = "Talk to history on Chat Itihaas";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return CHARACTERS.map((c) => ({ id: c.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const c = characterById((await params).id) ?? CHARACTERS[0];
  const ask = c.starters[0].en;
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560, paddingRight: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <Brand logo={await ogLogo()} />
            <div style={{ display: "flex", flexDirection: "column", color: "#fff", fontSize: 66, ...HEAD, lineHeight: 1.05 }}>
              <span>Chat with</span>
              <span style={{ color: "#ffb347" }}>{c.name}</span>
            </div>
            <div style={{ color: "#e7d8c6", fontSize: 28 }}>{`${c.yearsL?.en ?? c.years} · ${c.who.en}`}</div>
          </div>
          <Pill>Ask anything</Pill>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#f3ebe1", borderRadius: 32, border: "6px solid #2a1d2c", padding: 28, gap: 16, justifyContent: "center" }}>
          <OgBubble who="You" color="#2E7D5B" text={ask} right />
          <OgBubble who={c.name} color={c.color} text="Ha! Great question. Let me tell you what really happened..." />
          <div style={{ display: "flex", alignSelf: "flex-start", background: "#ffffff", color: "#6e5f66", fontSize: 22, padding: "10px 18px", borderRadius: 22 }}>typing...</div>
        </div>
      </OgFrame>
    ),
    await ogOptions(),
  );
}
