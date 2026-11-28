import { ImageResponse } from "next/og";
import { Brand, ogLogo, HEAD, OG_SIZE, OgBubble, OgFrame, Pill, ogOptions } from "@/lib/og";

// Home page ka link share karo toh ye preview
export const alt = "Chat Itihaas: History, as a group chat";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600, paddingRight: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <Brand logo={await ogLogo()} />
            <div style={{ display: "flex", flexDirection: "column", color: "#ffffff", fontSize: 76, ...HEAD, lineHeight: 1.02 }}>
              <span>History, as a</span>
              <span style={{ color: "#ffb347" }}>group chat</span>
            </div>
            <div style={{ color: "#e7d8c6", fontSize: 30, lineHeight: 1.3 }}>Newton, Pluto, the Taj Mahal... all in one WhatsApp group. Funny chats, real facts.</div>
          </div>
          <Pill>Start reading</Pill>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#f3ebe1", borderRadius: 32, border: "6px solid #2a1d2c", padding: 26, gap: 14, justifyContent: "center" }}>
          <div style={{ display: "flex", alignSelf: "center", background: "#e6d9c8", color: "#3a4664", fontSize: 20, padding: "4px 16px", borderRadius: 999 }}>Solar System Official</div>
          <OgBubble who="Sun" color="#B8480A" text="Good morning family, roll call" />
          <OgBubble who="Pluto" color="#8B3FA8" text="Present sir" />
          <OgBubble who="IAU (Admin)" color="#C2412D" text="From 2006, Pluto is no longer a planet" />
          <div style={{ display: "flex", alignSelf: "center", background: "#e6d9c8", color: "#3a4664", fontSize: 20, padding: "4px 16px", borderRadius: 999 }}>IAU removed Pluto</div>
        </div>
      </OgFrame>
    ),
    await ogOptions(),
  );
}
