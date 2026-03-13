"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import type { Agent } from "@/lib/agents";
import { ActivateModal } from "@/components/agents/activate-modal";
import { AgentCard } from "@/components/agents/agent-card";
import { Input } from "@/components/ui/input";
import { AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

const TABS = ["All", "Active", "Standby"] as const;
type Tab = (typeof TABS)[number];

export default function AgentsPage() {
  const [tab, setTab] = useState<Tab>("All");
  const [search, setSearch] = useState("");
  const [modalAgent, setModalAgent] = useState<Agent | null>(null);
  const [liveStatuses, setLiveStatuses] = useState<
    Record<string, "active" | "standby" | "offline">
  >({});

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const res = await fetch("/api/agent-status");
        const data = (await res.json()) as { ok: boolean; statuses: Record<string, string> };
        if (data.ok) {
          setLiveStatuses(data.statuses as Record<string, "active" | "standby" | "offline">);
        }
      } catch {
        /* keep existing */
      }
    };
    void fetchStatuses();
    const id = setInterval(() => void fetchStatuses(), 15000);
    return () => clearInterval(id);
  }, []);

  const getStatus = (agent: Agent) => liveStatuses[agent.id] ?? agent.status;

  const filtered = AGENTS.filter((a) => {
    const status = getStatus(a);
    const matchesTab =
      tab === "All" ||
      (tab === "Active" && status === "active") ||
      (tab === "Standby" && status === "standby");
    const matchesSearch =
      !search ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.domain.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-mono text-2xl tracking-widest text-firm-ghost uppercase font-bold">
            C-Suite
          </h1>
          <p className="text-xs text-zinc-500 mt-1">{AGENTS.length} agents configured</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <div className="flex gap-1 border border-zinc-800 rounded-lg p-1 bg-zinc-950">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-3 py-1.5 text-xs rounded font-medium transition-colors",
                tab === t ? "bg-zinc-800 text-firm-ghost" : "text-zinc-500 hover:text-zinc-300",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search agents..."
            className="pl-9 bg-zinc-950 border-zinc-800 text-firm-ghost placeholder:text-zinc-600 text-sm h-9"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-4">
        {filtered.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onActivate={setModalAgent}
            liveStatus={liveStatuses[agent.id]}
          />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-4 text-center py-16 text-zinc-600 text-sm">
            No agents match your filter.
          </div>
        )}
      </div>

      <ActivateModal
        agent={modalAgent}
        open={!!modalAgent}
        onOpenChange={(open) => !open && setModalAgent(null)}
      />
    </div>
  );
}
