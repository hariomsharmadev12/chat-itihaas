"use client";

// 🎬 Chat ka 9:16 video (Reels / Shorts / Status ke liye), seedha browser mein banta hai.
// Canvas pe chat "chalta" hai (typing… phir message) aur MediaRecorder use record karta hai.
import { memberOf, type Chat, type Line } from "@/lib/chats";

const W = 720;
const H = 1280;
const FPS = 30;
const PAD = 36;
const BUBBLE_MAX = W - PAD * 2 - 90;
const FONT = `"Inter", "Segoe UI", system-ui, sans-serif`;

type Item = { line: Line; at: number; h: number; lines: string[] };

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > max && cur) {
      out.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out.slice(0, 6);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function pickMime() {
  const opts = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  return opts.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";
}

export function canMakeVideo() {
  return typeof window !== "undefined" && "MediaRecorder" in window && !!pickMime() && !!HTMLCanvasElement.prototype.captureStream;
}

export async function makeChatVideo(chat: Chat, site: string, onProgress: (p: number) => void): Promise<{ blob: Blob; ext: string }> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Timeline: intro 1.5s, har message ~1.9s (typing + padhne ka time), end card 3.5s
  const lines = chat.lines.filter((l) => l.kind === "msg" || l.kind === "system").slice(0, 12);
  ctx.font = `30px ${FONT}`;
  const items: Item[] = [];
  let t = 1.5;
  for (const line of lines) {
    const text = "text" in line ? line.text : "";
    const wrapped = line.kind === "msg" ? wrap(ctx, text, BUBBLE_MAX - 40) : [text];
    const h = line.kind === "msg" ? 64 + wrapped.length * 38 : 56;
    const typing = line.kind === "msg" ? 0.7 : 0.2;
    t += typing;
    items.push({ line, at: t, h, lines: wrapped });
    t += line.kind === "msg" ? Math.min(2.2, 0.9 + text.length * 0.025) : 0.8;
  }
  const endAt = t + 0.3;
  const total = endAt + 3.5;

  const top = 210; // chat area shuru
  const bottom = H - 120;

  function draw(now: number) {
    // Background
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1c1028");
    g.addColorStop(0.6, "#2a1220");
    g.addColorStop(1, "#6a2420");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Header
    ctx.fillStyle = chat.cover;
    ctx.beginPath();
    ctx.arc(PAD + 34, 110, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(chat.members[0]?.short ?? "", PAD + 34, 119);
    ctx.textAlign = "left";
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText(chat.group.slice(0, 26), PAD + 84, 104);
    ctx.font = `24px ${FONT}`;
    ctx.fillStyle = "#bfae9c";
    ctx.fillText(`${chat.era} · ${chat.members.length} members`, PAD + 84, 138);

    // Progress bar
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    rr(ctx, PAD, 36, W - PAD * 2, 8, 4);
    ctx.fill();
    ctx.fillStyle = "#f2b544";
    rr(ctx, PAD, 36, (W - PAD * 2) * Math.min(1, now / total), 8, 4);
    ctx.fill();

    // Chat panel
    ctx.fillStyle = "#f3ebe1";
    rr(ctx, 20, top - 20, W - 40, bottom - top + 40, 36);
    ctx.fill();
    ctx.save();
    rr(ctx, 20, top - 20, W - 40, bottom - top + 40, 36);
    ctx.clip();

    const shown = items.filter((it) => it.at <= now);
    const next = items.find((it) => it.at > now);
    const typingFor = next && next.line.kind === "msg" && next.at - now < 0.7 ? next : null;
    // Neeche se upar: aakhri message hamesha dikhe
    const totalH = shown.reduce((s, it) => s + it.h + 18, 0) + (typingFor ? 80 : 0);
    let y = Math.min(top, bottom - totalH);
    for (const it of shown) {
      const age = now - it.at;
      const pop = Math.min(1, age / 0.25);
      ctx.globalAlpha = pop;
      if (it.line.kind === "system") {
        ctx.font = `24px ${FONT}`;
        const text = it.lines[0].slice(0, 40);
        const w = ctx.measureText(text).width + 40;
        ctx.fillStyle = "#e6d9c8";
        rr(ctx, (W - w) / 2, y + 4, w, 46, 23);
        ctx.fill();
        ctx.fillStyle = "#3a4664";
        ctx.textAlign = "center";
        ctx.fillText(text, W / 2, y + 35);
        ctx.textAlign = "left";
      } else if (it.line.kind === "msg") {
        const m = memberOf(chat, it.line.from);
        ctx.font = `30px ${FONT}`;
        const w = Math.max(...it.lines.map((l) => ctx.measureText(l).width), 160) + 44;
        const x = PAD + 10;
        ctx.fillStyle = "#fff";
        rr(ctx, x, y + (1 - pop) * 20, w, it.h, 26);
        ctx.fill();
        ctx.font = `bold 24px ${FONT}`;
        ctx.fillStyle = m.color;
        ctx.fillText(m.name, x + 22, y + 36 + (1 - pop) * 20);
        ctx.font = `30px ${FONT}`;
        ctx.fillStyle = "#1d1420";
        it.lines.forEach((l, k) => ctx.fillText(l, x + 22, y + 76 + k * 38 + (1 - pop) * 20));
      }
      ctx.globalAlpha = 1;
      y += it.h + 18;
    }
    if (typingFor && typingFor.line.kind === "msg") {
      const m = memberOf(chat, typingFor.line.from);
      ctx.fillStyle = "#fff";
      rr(ctx, PAD + 10, y, 230, 62, 26);
      ctx.fill();
      ctx.font = `bold 24px ${FONT}`;
      ctx.fillStyle = m.color;
      ctx.fillText(m.name.slice(0, 10), PAD + 32, y + 40);
      for (let k = 0; k < 3; k++) {
        const bounce = Math.sin(now * 8 + k) * 4;
        ctx.fillStyle = "#8a7d86";
        ctx.beginPath();
        ctx.arc(PAD + 175 + k * 18, y + 32 + bounce, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Neeche brand
    ctx.fillStyle = "#f2b544";
    ctx.font = `bold 28px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(`Chat Itihaas · ${site}`, W / 2, H - 50);
    ctx.textAlign = "left";

    // End card: Asli Fact
    if (now >= endAt) {
      const a = Math.min(1, (now - endAt) / 0.4);
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(18,12,22,0.86)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffa41b";
      ctx.font = `bold 34px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText(chat.author ? `📝 @${chat.author}` : "✅ REAL FACT", W / 2, 400);
      ctx.fillStyle = "#fbeedd";
      ctx.font = `34px ${FONT}`;
      const fl = wrap(ctx, chat.fact.text || chat.hook, W - 120).slice(0, 8);
      fl.forEach((l, k) => ctx.fillText(l, W / 2, 480 + k * 48));
      ctx.fillStyle = "#ffa41b";
      rr(ctx, W / 2 - 230, 900, 460, 86, 43);
      ctx.fill();
      ctx.fillStyle = "#1d1420";
      ctx.font = `bold 32px ${FONT}`;
      ctx.fillText(`Read more on ${site}`, W / 2, 955);
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;
    }
  }

  const mime = pickMime();
  const stream = canvas.captureStream(FPS);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<void>((resolve) => (rec.onstop = () => resolve()));

  draw(0);
  rec.start(250);
  const t0 = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const now = (performance.now() - t0) / 1000;
      draw(Math.min(now, total));
      onProgress(Math.min(1, now / total));
      if (now >= total) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  await done;
  return { blob: new Blob(chunks, { type: mime.split(";")[0] }), ext: mime.includes("mp4") ? "mp4" : "webm" };
}
