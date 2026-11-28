// WhatsApp / Insta / Google preview images (1200x630) ka common design
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";

export const OG_SIZE = { width: 1200, height: 630 };

// Site wale fonts (Baloo 2 headings, Inter text). Sirf English/Hinglish akshar hain, emoji pehle hi hata dete hain.
export async function ogOptions() {
  const dir = join(process.cwd(), "lib/fonts");
  const [baloo, inter, interBold] = await Promise.all(["baloo2-800.woff", "inter-400.woff", "inter-600.woff"].map((f) => readFile(join(dir, f))));
  return {
    ...OG_SIZE,
    fonts: [
      { name: "Baloo 2", data: baloo, weight: 800 as const, style: "normal" as const },
      { name: "Inter", data: inter, weight: 400 as const, style: "normal" as const },
      { name: "Inter", data: interBold, weight: 600 as const, style: "normal" as const },
    ],
  };
}

export const HEAD = { fontFamily: "Baloo 2", fontWeight: 800 } as const;

export function OgFrame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#120c16",
        backgroundImage: "radial-gradient(circle at 78% 18%, rgba(255,164,27,0.55), rgba(255,164,27,0) 42%), linear-gradient(160deg, #3a1d14 0%, #1d1420 45%, #120c16 100%)",
        padding: 56,
        fontFamily: "Inter",
      }}
    >
      {/* neeche mehlon ki halki silhouette */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, display: "flex", backgroundImage: "linear-gradient(0deg, rgba(90,29,34,0.75), rgba(90,29,34,0))" }} />
      {children}
    </div>
  );
}

let logoCache: string | undefined;
// public/icons/icon-192.png -> data URL (preview image ke andar logo)
export async function ogLogo() {
  logoCache ??= `data:image/png;base64,${(await readFile(join(process.cwd(), "public/icons/icon-192.png"))).toString("base64")}`;
  return logoCache;
}

export function Brand({ logo }: { logo: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} width={58} height={58} alt="" style={{ borderRadius: 14 }} />
      <div style={{ color: "#f2b544", fontSize: 36, ...HEAD }}>Chat Itihaas</div>
    </div>
  );
}

export function OgBubble({ who, color, text, right }: { who: string; color: string; text: string; right?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        background: right ? "#dcf8c6" : "#ffffff",
        borderRadius: 22,
        padding: "12px 20px",
        alignSelf: right ? "flex-end" : "flex-start",
        maxWidth: "90%",
        boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
      }}
    >
      <div style={{ color, fontSize: 21, fontWeight: 600 }}>{who}</div>
      <div style={{ color: "#1d1420", fontSize: 27, lineHeight: 1.25 }}>{text}</div>
    </div>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", alignSelf: "flex-start", backgroundImage: "linear-gradient(180deg, #ffd36d, #f2a52a)", color: "#2a1606", fontSize: 28, ...HEAD, padding: "8px 28px", borderRadius: 999 }}>
      {children}
    </div>
  );
}

export const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
