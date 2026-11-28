import { ImageResponse } from "next/og";
import { Brand, ogLogo, HEAD, OG_SIZE, OgFrame, Pill, clip, ogOptions } from "@/lib/og";
import { stripEmoji } from "@/lib/chats";
import { getCreatorProfile } from "@/lib/store";

// Profile ka link share karo toh ye preview (Insta jaisa)
export const alt = "Creator profile on Chat Itihaas";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  const name = decodeURIComponent((await params).name).toLowerCase();
  const p = await getCreatorProfile(name).catch(() => null);
  const stats: [string, number][] = [
    ["chats", p?.chats.length ?? 0],
    ["followers", p?.followers.length ?? 0],
    ["likes", p?.likes ?? 0],
  ];
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <Brand logo={await ogLogo()} />
          <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
            <div style={{ display: "flex", padding: 8, borderRadius: 999, backgroundImage: "linear-gradient(45deg, #feda75, #d62976, #962fbf)" }}>
              <div style={{ width: 200, height: 200, borderRadius: 999, border: "8px solid #120c16", background: p?.color || "#d48a1e", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 84, ...HEAD }}>
                {name.slice(0, 2).toUpperCase()}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ color: "#fff", fontSize: 72, ...HEAD }}>{`@${clip(name, 20)}`}</div>
              {p?.bio ? <div style={{ color: "#e7d8c6", fontSize: 30 }}>{clip(stripEmoji(p.bio), 60)}</div> : null}
              <div style={{ display: "flex", gap: 40 }}>
                {stats.map(([l, n]) => (
                  <div key={l} style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ color: "#f2b544", fontSize: 52, ...HEAD }}>{String(n)}</div>
                    <div style={{ color: "#bfae9c", fontSize: 24 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <Pill>Follow on Chat Itihaas</Pill>
        </div>
      </OgFrame>
    ),
    await ogOptions(),
  );
}
