import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPanel from "@/components/AdminPanel";
import { adminReady, isAdmin } from "@/lib/admin";
import { adminChats, adminComments, adminReported, dbWritable } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// 🛡️ /admin: pending chats approve karo, report hue chats dekho, comments hatao
export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-white/60">Loading…</p>}>
      <Admin />
    </Suspense>
  );
}

async function Admin() {
  if (!adminReady())
    return (
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="font-display text-3xl font-extrabold">🛡️ Admin</h1>
        <p className="mt-3 text-white/70">
          <code>.env.local</code> mein <code>ADMIN_PASSWORD=koi-lamba-password</code> daalo (kam se kam 8 akshar), phir server restart karo.
        </p>
      </main>
    );
  if (!(await isAdmin())) return <AdminPanel loggedIn={false} />;
  if (!dbWritable) return <p className="p-10 text-center">Database set nahi hai</p>;

  const [pending, users, reported, comments] = await Promise.all([
    adminChats("status=eq.pending", 60),
    adminChats("kind=eq.user&status=eq.published", 40),
    adminReported(),
    adminComments(60),
  ]);
  const reportedChats = reported.length
    ? await adminChats(`slug=in.(${reported.map((r) => `"${r.slug}"`).join(",")})`, 60)
    : [];
  const reports = Object.fromEntries(reported.map((r) => [r.slug, r.reports]));

  return <AdminPanel loggedIn pending={pending} users={users} reported={reportedChats.map((c) => ({ ...c, reports: reports[c.slug] ?? 0 }))} comments={comments} />;
}
