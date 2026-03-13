"use client";

import { Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AGENT_ICONS, JAZZ_EMOJI } from "@/lib/agent-icons";
import { AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

const CSUITE = AGENTS.filter((a) => a.id !== "jazz");
const JAZZ = AGENTS.find((a) => a.id === "jazz")!;

export default function OrgChart() {
  const router = useRouter();
  const [liveStatuses, setLiveStatuses] = useState<
    Record<string, "active" | "standby" | "offline">
  >({});
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<
    Array<{ x1: number; y1: number; x2: number; y2: number; active: boolean }>
  >([]);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch("/api/agent-status");
        const data = (await res.json()) as { ok: boolean; statuses: Record<string, string> };
        if (data.ok) {
          setLiveStatuses(data.statuses as Record<string, "active" | "standby" | "offline">);
        }
      } catch {
        /* ignore */
      }
    };
    void fetch_();
    const id = setInterval(() => void fetch_(), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const update = () => {
      const jazzEl = container.querySelector("[data-node='jazz']");
      if (!jazzEl) {
        return;
      }
      const jazzRect = jazzEl.getBoundingClientRect();
      const cRect = container.getBoundingClientRect();
      const jx = jazzRect.left + jazzRect.width / 2 - cRect.left;
      const jy = jazzRect.bottom - cRect.top;
      const newLines: typeof lines = [];
      CSUITE.forEach((a) => {
        const el = container.querySelector(`[data-node='${a.id}']`);
        if (!el) {
          return;
        }
        const r = el.getBoundingClientRect();
        newLines.push({
          x1: jx,
          y1: jy,
          x2: r.left + r.width / 2 - cRect.left,
          y2: r.top - cRect.top,
          active: liveStatuses[a.id] === "active",
        });
      });
      setLines(newLines);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [liveStatuses]);

  const statusColor = (id: string) => {
    const s = liveStatuses[id] ?? "standby";
    return s === "active" ? "#4ADE80" : s === "offline" ? "#F87171" : "#6B7280";
  };

  // Jazz uses emoji

  return (
    <div
      className="h-screen bg-black flex flex-col overflow-auto"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-zinc-900">
        <span className="font-mono text-xs tracking-[0.3em] text-zinc-500 uppercase">The Firm</span>
        <div className="flex items-center gap-4">
          <span className="text-xs text-zinc-700 font-mono">
            {Object.values(liveStatuses).filter((s) => s === "active").length} active
          </span>
          <button
            onClick={() => router.push("/settings")}
            className="text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            <Settings size={15} />
          </button>
        </div>
      </div>

      {/* Org chart */}
      <div
        ref={containerRef}
        className="relative flex-1 flex flex-col items-center pt-8 sm:pt-12 pb-16"
      >
        {/* SVG lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <defs>
            <filter id="lineglow">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {lines.map((l, i) => {
            const midY = (l.y1 + l.y2) / 2;
            return (
              <path
                key={i}
                d={`M ${l.x1} ${l.y1} C ${l.x1} ${midY}, ${l.x2} ${midY}, ${l.x2} ${l.y2}`}
                fill="none"
                stroke={l.active ? "#27272a" : "#18181b"}
                strokeWidth={l.active ? "1.5" : "1"}
                filter={l.active ? "url(#lineglow)" : undefined}
              />
            );
          })}
        </svg>

        {/* Jazz CEO */}
        <div className="relative z-10 mb-12 sm:mb-20">
          <button
            data-node="jazz"
            onClick={() => router.push("/agents/jazz")}
            onMouseEnter={() => setHoveredId("jazz")}
            onMouseLeave={() => setHoveredId(null)}
            className={cn(
              "group flex flex-col items-center gap-4 px-12 py-8 rounded-2xl border transition-all duration-300",
              "bg-zinc-950 border-zinc-800 hover:border-zinc-600",
              hoveredId === "jazz" && "shadow-[0_0_40px_rgba(192,192,192,0.08)] border-zinc-600",
            )}
          >
            {/* Status ring */}
            <div className="relative">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: "#C0C0C015", border: "1px solid #C0C0C030" }}
              >
                <span className="text-3xl">{JAZZ_EMOJI}</span>
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                  style={{ backgroundColor: statusColor("jazz") }}
                />
                <span
                  className="relative inline-flex rounded-full h-3 w-3 border-2 border-black"
                  style={{ backgroundColor: statusColor("jazz") }}
                />
              </span>
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-firm-ghost tracking-wide">{JAZZ.name}</p>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest mt-0.5">
                {JAZZ.title}
              </p>
            </div>
          </button>
        </div>

        {/* C-Suite grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl w-full px-4 sm:px-6">
          {CSUITE.map((agent) => {
            const { icon: Icon, color } = AGENT_ICONS[agent.id] ?? {
              icon: Settings,
              color: "#888",
            };
            const status = liveStatuses[agent.id] ?? "standby";
            const isHovered = hoveredId === agent.id;

            return (
              <button
                key={agent.id}
                data-node={agent.id}
                onClick={() => router.push(`/agents/${agent.id}`)}
                onMouseEnter={() => setHoveredId(agent.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  "relative flex flex-col items-center gap-3 px-4 py-6 rounded-xl border transition-all duration-200",
                  "bg-zinc-950 border-zinc-900 hover:border-zinc-700 hover:bg-zinc-900/50",
                )}
                style={
                  isHovered ? { borderColor: color + "40", boxShadow: `0 0 20px ${color}08` } : {}
                }
              >
                {/* Icon box */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
                  style={{
                    backgroundColor: color + (isHovered ? "20" : "10"),
                    border: `1px solid ${color}${isHovered ? "40" : "20"}`,
                  }}
                >
                  <Icon size={22} style={{ color }} strokeWidth={1.5} />
                </div>

                <div className="text-center">
                  <p className="text-sm font-semibold text-firm-ghost">{agent.name}</p>
                  <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-wider mt-0.5">
                    {agent.title.replace("Chief ", "").replace(" Officer", "")}
                  </p>
                </div>

                {/* Status */}
                <div className="flex items-center gap-1.5">
                  {status === "active" ? (
                    <span className="relative flex h-1.5 w-1.5">
                      <span
                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                        style={{ backgroundColor: color }}
                      />
                      <span
                        className="relative inline-flex rounded-full h-1.5 w-1.5"
                        style={{ backgroundColor: color }}
                      />
                    </span>
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
                  )}
                  <span
                    className={cn(
                      "text-[9px] font-mono uppercase tracking-widest",
                      status === "active" ? "text-zinc-400" : "text-zinc-600",
                    )}
                  >
                    {status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="absolute bottom-5 text-[10px] text-zinc-800 font-mono tracking-widest uppercase">
          Executive Intelligence Network
        </p>
      </div>
    </div>
  );
}
