"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createCollab, loadCollab, saveCollab } from "@/app/actions";
import { apiCollab } from "./api";
import type { Draft } from "@/lib/draft";
import { useMsg, useT } from "./lang";

type Info = { owner: string; partner: string | null; me: string };

// 🤝 Collab sync: apne badlaav save karo (1 sec ruk ke), dost ke badlaav har 4 second mein lao
export function useCollab(id: string | undefined, draft: Draft, setDraft: (d: Draft) => void) {
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<"" | "saving" | "saved">("");
  const synced = useRef("");
  const lastAt = useRef("");
  const me = info?.me;

  useEffect(() => {
    if (!id) return;
    let live = true;
    loadCollab(id).then((r) => {
      if (!live) return;
      if (!r.state) return setError(r.error ?? "Collab nahi mila");
      synced.current = JSON.stringify(r.state.data);
      lastAt.current = r.state.updatedAt;
      setInfo({ owner: r.state.owner, partner: r.state.partner, me: r.state.me });
      setDraft(r.state.data);
    });
    return () => {
      live = false;
    };
  }, [id, setDraft]);

  useEffect(() => {
    if (!id || !me) return;
    const json = JSON.stringify(draft);
    if (json === synced.current) return;
    const tm = setTimeout(() => {
      setSaving("saving");
      saveCollab(id, draft).then((r) => {
        if (r.updatedAt) {
          synced.current = json;
          lastAt.current = r.updatedAt;
          setSaving("saved");
        } else setError(r.error ?? "Save nahi hua");
      });
    }, 1000);
    return () => clearTimeout(tm);
  }, [id, me, draft]);

  useEffect(() => {
    if (!id || !me) return;
    const iv = setInterval(async () => {
      const r = await apiCollab(id).catch(() => ({ state: undefined }));
      if (!r.state) return;
      setInfo((p) => (p ? { ...p, partner: r.state!.partner } : p));
      const s = r.state;
      if (s.updatedBy !== me && Date.parse(s.updatedAt) > Date.parse(lastAt.current)) {
        synced.current = JSON.stringify(s.data);
        lastAt.current = s.updatedAt;
        setDraft(s.data);
      }
    }, 4000);
    return () => clearInterval(iv);
  }, [id, me, setDraft]);

  return { info, error, saving };
}

export function CollabBar({
  id,
  draft,
  name,
  state,
}: {
  id?: string;
  draft: Draft;
  name: string;
  state: { info: Info | null; error: string; saving: "" | "saving" | "saved" };
}) {
  const t = useT();
  const tm = useMsg();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (!id)
    return (
      <button
        type="button"
        disabled={!name || busy}
        onClick={async () => {
          setBusy(true);
          const r = await createCollab(draft);
          setBusy(false);
          if (r.id) router.replace(`/banao?collab=${r.id}`);
          else setMsg(tm(r.error ?? ""));
        }}
        className="glass flex items-center gap-3 self-start rounded-2xl px-4 py-3 text-left text-sm hover:bg-white/10 disabled:opacity-50"
      >
        <span className="text-2xl">🤝</span>
        <span>
          <span className="block font-semibold">{t("Dost ke saath milke likho", "Write together with a friend", "दोस्त के साथ मिलकर लिखो")}</span>
          <span className="block text-dusk">{msg || t("Link bhejo, dono ek hi chat mein likhoge", "Share a link, you both edit the same chat", "लिंक भेजो, दोनों एक ही चैट में लिखोगे")}</span>
        </span>
      </button>
    );

  const { info, error, saving } = state;
  async function share() {
    const url = location.href;
    const text = t("Mere saath ye chat likho 🤝", "Write this chat with me 🤝", "मेरे साथ ये चैट लिखो 🤝");
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setMsg(t("Link copy ho gaya ✅", "Link copied ✅", "लिंक कॉपी हो गया ✅"));
      }
    } catch {
      // band kiya
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#6ea2ff]/40 bg-[#16264a]/80 px-4 py-3 text-sm backdrop-blur">
      <span className="text-2xl">🤝</span>
      <div className="min-w-0 flex-1">
        {error ? (
          <p className="text-[#ffc9c0]">{tm(error)}</p>
        ) : !info ? (
          <p>{t("Collab load ho raha hai…", "Loading collab…", "कोलैब लोड हो रहा है…")}</p>
        ) : (
          <>
            <p className="font-semibold">
              @{info.owner} × {info.partner ? `@${info.partner}` : <span className="text-dusk">{t("dost ka intezaar…", "waiting for your friend…", "दोस्त का इंतज़ार…")}</span>}
            </p>
            <p className="text-dusk">
              {saving === "saving" ? t("Save ho raha hai…", "Saving…", "सेव हो रहा है…") : saving === "saved" ? t("Save ho gaya ✓ · dono ke badlaav yahan aate hain", "Saved ✓ · both your edits show up here", "सेव हो गया ✓") : t("Jo bhi likhoge, dono ko dikhega", "Whatever you write, both of you see it", "जो भी लिखोगे, दोनों को दिखेगा")}
              {msg && ` · ${msg}`}
            </p>
          </>
        )}
      </div>
      {info && !info.partner && (
        <button type="button" onClick={share} className="min-h-10 rounded-xl bg-[#4f8cff] px-4 font-semibold text-white">
          {t("Dost ko link bhejo", "Send link to friend", "दोस्त को लिंक भेजो")}
        </button>
      )}
    </div>
  );
}
