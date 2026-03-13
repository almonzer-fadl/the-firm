"use client";

import { RefreshCw } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOCK_SESSIONS } from "@/lib/agents";
import { fetchSessions } from "@/lib/gateway";
import { cn } from "@/lib/utils";

type Session = (typeof MOCK_SESSIONS)[number];

const STATUS_CHIP: Record<string, string> = {
  active: "border-firm-green/30 text-firm-green bg-firm-green/10",
  idle: "border-firm-amber/30 text-firm-amber bg-firm-amber/10",
  closed: "border-zinc-700 text-zinc-500 bg-zinc-900",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchSessions();
    setSessions(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-mono text-2xl tracking-widest text-firm-ghost uppercase font-bold">
            Sessions
          </h1>
          <p className="text-xs text-zinc-500 mt-1">{sessions.length} sessions loaded</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="border-zinc-700 text-zinc-400 hover:text-firm-ghost hover:bg-zinc-800 gap-2"
          onClick={load}
          disabled={loading}
        >
          <RefreshCw size={13} className={cn(loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      <div className="border border-zinc-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950">
              <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Session Key
              </th>
              <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Channel
              </th>
              <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Model
              </th>
              <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Created
              </th>
              <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Last Message
              </th>
              <th className="text-left px-4 py-3 text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr
                key={s.id}
                className="border-b border-zinc-900 last:border-0 hover:bg-zinc-900/40 transition-colors"
              >
                <td className="px-4 py-3 font-mono text-xs text-zinc-300">{s.key}</td>
                <td className="px-4 py-3 text-xs text-zinc-400 capitalize">{s.channel}</td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-400">{s.model}</td>
                <td className="px-4 py-3 text-xs text-zinc-500">{fmtDate(s.created)}</td>
                <td className="px-4 py-3 text-xs text-zinc-500">{fmtDate(s.lastMessage)}</td>
                <td className="px-4 py-3">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs capitalize",
                      STATUS_CHIP[s.status] || STATUS_CHIP.closed,
                    )}
                  >
                    {s.status}
                  </Badge>
                </td>
              </tr>
            ))}
            {sessions.length === 0 && !loading && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-zinc-600 text-sm">
                  No sessions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
