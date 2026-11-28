import type { Metadata, Viewport } from "next";
import Aurora from "@/components/Aurora";
import { Suspense } from "react";
import StreakToast from "@/components/StreakToast";
import Welcome from "@/components/Welcome";
import { BottomNav, BottomNavView, Sidebar, SidebarView } from "@/components/Nav";
import "./globals.css";
import { siteUrl } from "@/lib/site";


export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Chat Itihaas: History, as a group chat 😂",
    template: "%s · Chat Itihaas",
  },
  description:
    "History and science as funny WhatsApp-style group chats, with a real fact at the end of every chat. Itihaas aur science ke asli kisse, funny group chats mein.",
  keywords: ["history", "itihaas", "funny history", "science facts", "class 10", "UPSC", "group chat", "Hinglish", "GK"],
  openGraph: {
    type: "website",
    siteName: "Chat Itihaas",
    locale: "en_IN",
    title: "Chat Itihaas: History, as a group chat 😂",
    description: "Newton, Pluto, the Taj Mahal... all in one WhatsApp group. Funny chats with a real fact at the end.",
  },
  twitter: { card: "summary_large_image" },
  applicationName: "Chat Itihaas",
  appleWebApp: { capable: true, title: "Chat Itihaas", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#120c16",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Inter:wght@400;500;600&family=Rozha+One&display=swap"
        />
      </head>
      <body>
        {/* Phone: upar content, neeche tab bar. Laptop (lg): left mein sidebar, right mein content */}
        <Aurora />
        <StreakToast />
        {/* 👋 Naye user ka tour (sirf pehli baar) */}
        <Suspense fallback={null}>
          <Welcome />
        </Suspense>
        <div className="flex min-h-dvh">
          <Suspense fallback={<SidebarView pathname="" />}>
            <Sidebar />
          </Suspense>
          <div className="flex min-w-0 flex-1 flex-col">
            {children}
            <Suspense fallback={<BottomNavView pathname="" />}>
              <BottomNav />
            </Suspense>
          </div>
        </div>
      </body>
    </html>
  );
}
