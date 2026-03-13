"use client";

import { useEffect, useState } from "react";

export function Header() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6 bg-black/80 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-firm-green animate-pulse" />
        <span className="text-xs text-zinc-400 font-mono">JAZZ ONLINE</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs text-zinc-500 font-mono">
          {new Date().toLocaleDateString("en-US", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
        <span className="text-sm text-firm-ghost font-mono tabular-nums">{time}</span>
      </div>
    </header>
  );
}
