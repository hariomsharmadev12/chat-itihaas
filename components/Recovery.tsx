"use client";

// 🔑 Recovery code: login ke bina account doosre phone pe wapas laana
import { useRouter } from "next/navigation";
import { useState } from "react";
import { makeRecoveryCode, restoreAccount } from "@/app/actions";
import { useMsg, useT } from "./lang";
import { ME_KEY, useLocal, writeLocal } from "./local";

export const REC_KEY = "ci:rec_made";

// Apne profile pe: code banao / dikhao
export function RecoveryCard({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const tm = useMsg();
  const [made, setMade] = useLocal(REC_KEY);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Code bana liya aur card band hai: profile pe kuch mat dikhao (Edit sheet mein dikhta rahega)
  if (compact && made && !open && !code) return null;

  async function make() {
    if (made && !confirm(t("Naya code banane se purana code kaam nahi karega. Banaye?", "A new code will stop the old one from working. Continue?", "नया कोड बनाने से पुराना कोड काम नहीं करेगा। बनाएँ?"))) return;
    setBusy(true);
    setError("");
    const r = await makeRecoveryCode();
    setBusy(false);
    if (r.code) {
      setCode(r.code);
      setMade("1");
    } else setError(tm(r.error ?? "Error"));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // copy nahi hua, user khud likh lega
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-gradient-to-br from-[#2b2010] to-night p-4 ring-1 ring-gold/30">
      <div className="flex items-start gap-3">
        <span aria-hidden className="text-2xl">🔑</span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{t("Account ka recovery code", "Account recovery code", "अकाउंट रिकवरी कोड")}</h2>
          <p className="text-sm text-white/70">
            {t(
              "Login nahi hai, toh phone badla ya browser saaf kiya toh account kho jaayega. Ye code likh lo, kisi bhi phone pe account wapas aa jayega.",
              "There's no login, so a new phone or a cleared browser loses your account. Save this code to get it back on any device.",
              "लॉगिन नहीं है, तो फ़ोन बदला या ब्राउज़र साफ़ किया तो अकाउंट खो जाएगा। ये कोड लिख लो, किसी भी फ़ोन पर अकाउंट वापस आ जाएगा।",
            )}
          </p>
        </div>
      </div>

      {code ? (
        <div className="flex flex-col gap-2">
          <p className="rounded-xl bg-white px-3 py-3 text-center font-mono text-2xl font-bold tracking-widest text-ink select-all">{code}</p>
          <div className="flex gap-2">
            <button type="button" onClick={copy} className="min-h-11 flex-1 rounded-xl bg-gold font-semibold text-ink">
              {copied ? t("Copy ho gaya ✅", "Copied ✅", "कॉपी हो गया ✅") : t("Copy karo", "Copy", "कॉपी करो")}
            </button>
            <button type="button" onClick={() => setCode("")} className="min-h-11 rounded-xl bg-white/10 px-4 font-semibold">
              {t("Ho gaya", "Done", "हो गया")}
            </button>
          </div>
          <p className="text-xs text-[#ffd9a0]">
            ⚠️ {t("Ye code dobara nahi dikhega. Screenshot ya notes mein save karo, aur kisi ko mat batana.", "You won't see this code again. Save it in notes or a screenshot, and never share it.", "ये कोड दोबारा नहीं दिखेगा। स्क्रीनशॉट या नोट्स में सेव करो, और किसी को मत बताना।")}
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            void make();
          }}
          disabled={busy}
          className="min-h-11 rounded-xl bg-gold font-semibold text-ink disabled:opacity-60"
        >
          {busy ? "…" : made ? t("Naya code banao", "Make a new code", "नया कोड बनाओ") : t("Recovery code banao", "Get my recovery code", "रिकवरी कोड बनाओ")}
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-[#ffc9c0]">
          {error}
        </p>
      )}
    </section>
  );
}

// Profile banane se pehle: "Pehle se account hai?"
export function RestoreForm() {
  const t = useT();
  const tm = useMsg();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await restoreAccount(value);
    setBusy(false);
    if (r.name) {
      writeLocal(ME_KEY, r.name);
      writeLocal(REC_KEY, "1");
      router.refresh();
    } else setError(tm(r.error ?? "Error"));
  }

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="mx-auto text-sm font-semibold text-gold underline-offset-4 hover:underline">
        🔑 {t("Pehle se account hai? Recovery code daalo", "Already have an account? Enter your recovery code", "पहले से अकाउंट है? रिकवरी कोड डालो")}
      </button>
    );

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
      <label htmlFor="rec" className="text-sm font-semibold">
        🔑 {t("Apna recovery code daalo", "Enter your recovery code", "अपना रिकवरी कोड डालो")}
      </label>
      <input
        id="rec"
        value={value}
        onChange={(e) => setValue(e.target.value.toUpperCase())}
        placeholder="ABCD-EFGH-JKMN"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className="rounded-xl bg-white px-3 py-3 text-center font-mono text-lg tracking-widest text-ink outline-none focus:ring-2 focus:ring-gold"
      />
      {error && (
        <p role="alert" className="text-sm text-[#ffc9c0]">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy || value.replace(/[^a-z0-9]/gi, "").length < 12} className="min-h-11 rounded-xl bg-gold font-semibold text-ink disabled:opacity-50">
        {busy ? "…" : t("Account wapas lao", "Restore my account", "अकाउंट वापस लाओ")}
      </button>
    </form>
  );
}
