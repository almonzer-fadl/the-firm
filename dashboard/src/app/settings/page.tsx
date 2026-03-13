"use client";

import { ArrowLeft, Settings } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AGENT_ICONS } from "@/lib/agent-icons";
import { AGENTS } from "@/lib/agents";
import { pingGateway } from "@/lib/gateway";
import { cn } from "@/lib/utils";

const CSUITE_ORDER = ["jazz", "cfo", "clo", "cto", "cio", "ciso", "cro", "coo"];

const MODELS = [
  { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6 (default)" },
  { value: "claude-opus-4-6", label: "Claude Opus 4.6" },
  { value: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
];

export default function SettingsPage() {
  const router = useRouter();
  const [gatewayUrl, setGatewayUrl] = useState("http://localhost:18789");
  const [model, setModel] = useState("claude-sonnet-4-6");
  const [pingStatus, setPingStatus] = useState<"idle" | "testing" | "ok" | "fail">("idle");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedUrl = localStorage.getItem("gatewayUrl");
    const storedModel = localStorage.getItem("model");
    if (storedUrl) {
      setGatewayUrl(storedUrl);
    }
    if (storedModel) {
      setModel(storedModel);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("gatewayUrl", gatewayUrl);
    localStorage.setItem("model", model);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePing = async () => {
    setPingStatus("testing");
    const ok = await pingGateway(gatewayUrl);
    setPingStatus(ok ? "ok" : "fail");
    setTimeout(() => setPingStatus("idle"), 3000);
  };

  return (
    <div className="flex flex-col h-screen" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Same top nav as agent pages */}
      <div className="flex items-center gap-0 border-b border-zinc-800 bg-black overflow-x-auto shrink-0 px-4">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-400 pr-4 border-r border-zinc-800 mr-2 py-3 shrink-0 transition-colors"
        >
          <ArrowLeft size={11} />
        </Link>
        {CSUITE_ORDER.map((agentId) => {
          const a = AGENTS.find((x) => x.id === agentId);
          if (!a) {
            return null;
          }
          const { icon: NavIcon, color } = AGENT_ICONS[a.id] ?? { icon: Settings, color: "#888" };
          return (
            <button
              key={a.id}
              onClick={() => router.push(`/agents/${a.id}`)}
              className="flex items-center gap-2 px-4 py-3 text-xs font-mono text-zinc-600 border-b-2 border-transparent hover:text-zinc-300 hover:border-zinc-700 shrink-0 transition-colors"
            >
              <NavIcon size={13} style={{ color: color + "66" }} strokeWidth={1.5} />
              <span className="uppercase tracking-wider">{a.name}</span>
            </button>
          );
        })}
        {/* Settings tab — active */}
        <div className="flex items-center gap-2 px-4 py-3 text-xs font-mono text-firm-ghost border-b-2 border-zinc-500 shrink-0 ml-auto">
          <Settings size={13} className="text-zinc-400" strokeWidth={1.5} />
          <span className="uppercase tracking-wider">Settings</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-8 py-8">
        <div className="max-w-xl space-y-6">
          {/* Gateway */}
          <div className="border border-zinc-800 rounded-lg p-5 bg-zinc-950 space-y-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 font-mono">Gateway</h2>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">URL</label>
              <Input
                value={gatewayUrl}
                onChange={(e) => setGatewayUrl(e.target.value)}
                className="bg-zinc-900 border-zinc-700 text-firm-ghost font-mono text-sm"
              />
              <p className="text-xs text-zinc-600 mt-1">Default: http://localhost:18789</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="border-zinc-700 text-zinc-400 hover:text-firm-ghost hover:bg-zinc-800"
                onClick={handlePing}
                disabled={pingStatus === "testing"}
              >
                {pingStatus === "testing" ? "Testing..." : "Test Connection"}
              </Button>
              {pingStatus === "ok" && <span className="text-xs text-firm-green">● Reachable</span>}
              {pingStatus === "fail" && (
                <span className="text-xs text-firm-red">● Unreachable</span>
              )}
            </div>
          </div>

          {/* Model */}
          <div className="border border-zinc-800 rounded-lg p-5 bg-zinc-950 space-y-4">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 font-mono">Model</h2>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Default Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-md px-3 py-2 text-sm text-firm-ghost focus:outline-none focus:border-zinc-500"
              >
                {MODELS.map((m) => (
                  <option key={m.value} value={m.value} className="bg-zinc-900">
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Save */}
          <Button
            className={cn(
              "font-medium transition-colors",
              saved ? "bg-firm-green text-black" : "bg-firm-platinum text-black hover:bg-white",
            )}
            onClick={handleSave}
          >
            {saved ? "Saved ✓" : "Save Settings"}
          </Button>

          {/* About */}
          <div className="border border-zinc-800 rounded-lg p-5 bg-zinc-950 space-y-3">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500 font-mono">About</h2>
            <div className="space-y-1.5 text-xs font-mono">
              {[
                ["Version", "0.1.0"],
                ["Platform", "OpenClaw · Jazz Agent System"],
                ["Agents", "8 C-suite agents"],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-4">
                  <span className="text-zinc-600 w-20 shrink-0">{k}</span>
                  <span className="text-zinc-400">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
