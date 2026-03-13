"use client";

import { useState } from "react";
import type { Agent } from "@/lib/agents";
import { ActivateModal } from "@/components/agents/activate-modal";
import { AgentCard } from "@/components/agents/agent-card";
import { Badge } from "@/components/ui/badge";
import { AGENTS, MOCK_ACTIVITY } from "@/lib/agents";
import { cn } from "@/lib/utils";

const STAT_CARDS = [
  { label: "Active Agents", value: "3", delta: "+0" },
  { label: "Sessions Today", value: "4", delta: "+2" },
  { label: "Memory Files", value: "12", delta: "+1" },
  { label: "Uptime", value: "99.9%", delta: "30d" },
];

const ACTIVITY_COLORS: Record<string, string> = {
  routing: "text-firm-platinum",
  completion: "text-firm-green",
  alert: "text-firm-red",
  briefing: "text-firm-amber",
  report: "text-zinc-400",
  planning: "text-zinc-400",
};

export default function HomePage() {
  const [modalAgent, setModalAgent] = useState<Agent | null>(null);
  const jazz = AGENTS.find((a) => a.id === "jazz")!;
  const csuite = AGENTS.filter((a) => a.id !== "jazz");
  const activeCount = AGENTS.filter((a) => a.status === "active").length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-mono text-3xl tracking-widest text-firm-ghost uppercase font-bold">
            The Firm
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Executive Intelligence Dashboard &mdash; {activeCount} agents active
          </p>
        </div>
        <Badge
          variant="outline"
          className="border-firm-green/30 text-firm-green bg-firm-green/5 font-mono text-xs"
        >
          OPERATIONAL
        </Badge>
      </div>

      {/* Jazz Hero Card */}
      <div className="border border-zinc-700 rounded-xl p-6 bg-zinc-950 relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none opacity-30"
          style={{ background: "#00FF4110" }}
        />
        <div className="relative flex items-start gap-5">
          <span className="text-5xl">{jazz.emoji}</span>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-semibold text-firm-ghost">{jazz.name}</h2>
              <span className="text-sm text-zinc-500">{jazz.title}</span>
              <Badge
                variant="outline"
                className="border-firm-green/30 text-firm-green bg-firm-green/10 text-xs ml-auto"
              >
                ACTIVE
              </Badge>
            </div>
            <p className="text-sm text-zinc-400 mb-3 max-w-2xl">{jazz.description}</p>
            <div className="flex flex-wrap gap-2">
              {jazz.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="text-xs px-2 py-0.5 rounded border border-zinc-700 text-zinc-400 bg-zinc-900"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {STAT_CARDS.map((stat) => (
          <div key={stat.label} className="border border-zinc-800 rounded-lg p-4 bg-zinc-950">
            <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">{stat.label}</p>
            <p className="text-2xl font-semibold text-firm-ghost font-mono">{stat.value}</p>
            <p className="text-xs text-zinc-600 mt-1 font-mono">{stat.delta}</p>
          </div>
        ))}
      </div>

      {/* Bottom: Agent Grid + Activity Feed */}
      <div className="grid grid-cols-3 gap-6">
        {/* Agent Grid */}
        <div className="col-span-2">
          <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-3 font-mono">
            C-Suite Roster
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {csuite.map((agent) => (
              <AgentCard key={agent.id} agent={agent} compact />
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div>
          <h3 className="text-xs uppercase tracking-widest text-zinc-500 mb-3 font-mono">
            Recent Activity
          </h3>
          <div className="space-y-1">
            {MOCK_ACTIVITY.map((item) => (
              <div
                key={item.id}
                className="border border-zinc-800 rounded-lg px-3 py-2.5 bg-zinc-950"
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <span
                    className={cn(
                      "text-xs font-medium",
                      ACTIVITY_COLORS[item.type] || "text-zinc-400",
                    )}
                  >
                    {item.agent}
                  </span>
                  <span className="text-xs text-zinc-600 ml-auto">{item.time}</span>
                </div>
                <p className="text-xs text-zinc-400">{item.action}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ActivateModal
        agent={modalAgent}
        open={!!modalAgent}
        onOpenChange={(open) => !open && setModalAgent(null)}
      />
    </div>
  );
}
