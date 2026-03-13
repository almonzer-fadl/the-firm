"use client";

import Link from "next/link";
import type { Agent } from "@/lib/agents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AgentCardProps {
  agent: Agent;
  onActivate?: (agent: Agent) => void;
  compact?: boolean;
  liveStatus?: "active" | "standby" | "offline";
}

const STATUS_STYLES = {
  active: "bg-firm-green/10 text-firm-green border-firm-green/20",
  standby: "bg-firm-amber/10 text-firm-amber border-firm-amber/20",
  offline: "bg-firm-red/10 text-firm-red border-firm-red/20",
};

export function AgentCard({ agent, onActivate, compact, liveStatus }: AgentCardProps) {
  const status = liveStatus ?? agent.status;
  if (compact) {
    return (
      <Link href={`/agents/${agent.id}`}>
        <div className="border border-zinc-800 rounded-lg p-3 bg-zinc-950 hover:bg-zinc-900 transition-colors cursor-pointer">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{agent.emoji}</span>
            <span className="text-xs font-medium text-firm-ghost">{agent.name}</span>
            <span
              className={cn(
                "ml-auto w-1.5 h-1.5 rounded-full",
                status === "active" ? "bg-firm-green" : "bg-firm-amber",
              )}
            />
          </div>
          <p className="text-xs text-zinc-500">{agent.title}</p>
        </div>
      </Link>
    );
  }

  return (
    <div className="border border-zinc-800 rounded-lg p-5 bg-zinc-950 hover:bg-zinc-900 transition-colors flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{agent.emoji}</span>
          <div>
            <p className="text-sm font-semibold text-firm-ghost">{agent.name}</p>
            <p className="text-xs text-zinc-500">{agent.title}</p>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-xs capitalize", STATUS_STYLES[status])}>
          {status}
        </Badge>
      </div>

      <p className="text-xs text-zinc-400 line-clamp-2">{agent.domain}</p>

      <Button
        size="sm"
        variant="outline"
        className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-firm-ghost text-xs"
        onClick={() => onActivate?.(agent)}
      >
        Activate
      </Button>
    </div>
  );
}
