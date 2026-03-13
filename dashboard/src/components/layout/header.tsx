"use client";

import { useEffect, useState } from "react";
import { pingGateway } from "@/lib/gateway";

export function Header() {
  const [time, setTime] = useState("");
  const [connected, setConnected] = useState<boolean | null>(null);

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

  useEffect(() => {
    const check = async () => {
      const ok = await pingGateway();
      setConnected(ok);
    };
    void check();
    const id = setInterval(() => void check(), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6 bg-black/80 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        {connected === null ? (
          <>
            <span className="w-2 h-2 rounded-full bg-zinc-600 animate-pulse" />
            <span className="text-xs text-zinc-600 font-mono">CONNECTING...</span>
          </>
        ) : connected ? (
          <>
            <span className="w-2 h-2 rounded-full bg-firm-green animate-pulse" />
            <span className="text-xs text-firm-green font-mono">● CONNECTED</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-firm-red" />
            <span className="text-xs text-firm-red font-mono">● OFFLINE</span>
          </>
        )}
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
