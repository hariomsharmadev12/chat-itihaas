"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

// Mouse ke saath 3D mein jhukne wala dabba (+ chamak). Phone pe touch se nahi hilta.
export default function Tilt({
  children,
  className = "",
  max = 8,
  glare = true,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function move(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const s = ref.current.style;
    s.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    s.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    s.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
    s.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
  }

  function leave() {
    const s = ref.current?.style;
    s?.setProperty("--rx", "0deg");
    s?.setProperty("--ry", "0deg");
  }

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`tilt ${className}`} style={style}>
      {children}
      {glare && <span className="tilt-glare" />}
    </div>
  );
}
