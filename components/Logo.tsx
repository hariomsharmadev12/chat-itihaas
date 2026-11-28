import Image from "next/image";

// 🏛️💬 Chat Itihaas ka logo: sunehra chat bubble, andar mahal, peeche shaam ka aasmaan (public/logo.svg)
export default function Logo({ size = 48, className = "" }: { size?: number; className?: string }) {
  return <Image src="/logo.svg" alt="" width={size} height={size} unoptimized priority className={`shrink-0 ${className}`} />;
}
