import Link from "next/link";
import { L } from "@/components/lang";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <p className="glass rounded-full px-3 py-1 text-xs">
        <L hi="Ye page left the group" en="This page left the group" />
      </p>
      <h1 className="font-display text-3xl font-extrabold">404 😅</h1>
      <p className="text-white/70">
        <L hi="Jo dhoond rahe ho, woh itihaas mein kho gaya." en="What you're looking for is lost in history." />
      </p>
      <Link href="/" className="rounded-2xl bg-saffron px-6 py-3 font-semibold text-ink">
        <L hi="Home chalo" en="Go home" />
      </Link>
    </main>
  );
}
