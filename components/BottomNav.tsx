"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/swipe", label: "Swipe", icon: SwipeIcon },
  { href: "/banao", label: "Banao", icon: PlusIcon },
];

export default function BottomNav() {
  const pathname = usePathname();
  // Chat padhte waqt nav chhupa do, poora dhyaan chat pe
  if (pathname.startsWith("/chat/")) return null;

  return (
    <>
      <div className="h-20" aria-hidden />
      <nav
        aria-label="Main"
        className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-md -translate-x-1/2 grid-cols-3 border-t border-line bg-white/95 px-3 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur"
      >
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          const isBanao = href === "/banao";
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 text-xs ${
                active ? "font-semibold text-ink" : "text-muted"
              }`}
            >
              {isBanao ? (
                <span className="flex h-8 w-11 items-center justify-center rounded-xl bg-saffron text-ink">
                  <Icon />
                </span>
              ) : (
                <Icon />
              )}
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}
function SwipeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M10 9l2-2 2 2M10 15l2 2 2-2" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
