"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useState } from "react";
import { use } from "react";
import { ActivateModal } from "@/components/agents/activate-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AGENTS, MOCK_SESSIONS } from "@/lib/agents";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  active: "border-firm-green/30 text-firm-green bg-firm-green/10",
  standby: "border-firm-amber/30 text-firm-amber bg-firm-amber/10",
  offline: "border-firm-red/30 text-firm-red bg-firm-red/10",
};

const SESSION_STATUS = {
  active: "text-firm-green",
  idle: "text-firm-amber",
  closed: "text-zinc-500",
};

export default function AgentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const agent = AGENTS.find((a) => a.id === id);
  const [modalOpen, setModalOpen] = useState(false);

  if (!agent) {
    notFound();
  }

  const agentSessions = MOCK_SESSIONS.filter((s) =>
    s.key.includes(agent.id === "jazz" ? "jazz" : agent.id),
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agents">
          <Button
            variant="ghost"
            size="sm"
            className="text-zinc-400 hover:text-firm-ghost gap-1 px-2"
          >
            <ArrowLeft size={14} />
            Back
          </Button>
        </Link>
      </div>

      {/* Agent Header */}
      <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950">
        <div className="flex items-start gap-5">
          <span className="text-5xl">{agent.emoji}</span>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-firm-ghost">{agent.name}</h1>
              <Badge
                variant="outline"
                className={cn("text-xs capitalize", STATUS_STYLES[agent.status])}
              >
                {agent.status}
              </Badge>
            </div>
            <p className="text-sm text-zinc-500 mb-3">{agent.title}</p>
            <p className="text-sm text-zinc-400 leading-relaxed">{agent.description}</p>
          </div>
        </div>
      </div>

      {/* Domain */}
      <div className="border border-zinc-800 rounded-lg p-4 bg-zinc-950">
        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2 font-mono">Domain</p>
        <p className="text-sm text-zinc-300">{agent.domain}</p>
      </div>

      {/* Capabilities */}
      <div className="border border-zinc-800 rounded-lg p-4 bg-zinc-950">
        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-3 font-mono">
          Capabilities
        </p>
        <div className="flex flex-wrap gap-2">
          {agent.capabilities.map((cap) => (
            <span
              key={cap}
              className="text-xs px-3 py-1 rounded-full border border-zinc-700 text-zinc-300 bg-zinc-900"
            >
              {cap}
            </span>
          ))}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="border border-zinc-800 rounded-lg p-4 bg-zinc-950">
        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-3 font-mono">
          Recent Sessions
        </p>
        {agentSessions.length > 0 ? (
          <table className="w-full text-xs">
            <thead>
              <tr className="text-zinc-600 border-b border-zinc-800">
                <th className="text-left py-2 font-normal">Key</th>
                <th className="text-left py-2 font-normal">Channel</th>
                <th className="text-left py-2 font-normal">Model</th>
                <th className="text-left py-2 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {agentSessions.map((s) => (
                <tr key={s.id} className="border-b border-zinc-900 last:border-0">
                  <td className="py-2 text-zinc-300 font-mono">{s.key}</td>
                  <td className="py-2 text-zinc-400">{s.channel}</td>
                  <td className="py-2 text-zinc-400 font-mono">{s.model}</td>
                  <td
                    className={cn(
                      "py-2 capitalize",
                      SESSION_STATUS[s.status as keyof typeof SESSION_STATUS],
                    )}
                  >
                    {s.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-zinc-600">No recent sessions.</p>
        )}
      </div>

      {/* Activate */}
      <Button
        className="bg-firm-platinum text-black hover:bg-white font-medium"
        onClick={() => setModalOpen(true)}
      >
        Activate {agent.name}
      </Button>

      <ActivateModal agent={agent} open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
