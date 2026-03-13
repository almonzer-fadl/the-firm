"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pingGateway } from "@/lib/gateway";
import { cn } from "@/lib/utils";

const MODELS = [
  { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6 (default)" },
  { value: "claude-opus-4-6", label: "Claude Opus 4.6" },
  { value: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
];

export default function SettingsPage() {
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
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-mono text-2xl tracking-widest text-firm-ghost uppercase font-bold">
          Settings
        </h1>
        <p className="text-xs text-zinc-500 mt-1">Configure gateway and model preferences</p>
      </div>

      {/* Gateway URL */}
      <div className="border border-zinc-800 rounded-lg p-5 bg-zinc-950 space-y-4">
        <h2 className="text-xs uppercase tracking-widest text-zinc-500 font-mono">Gateway</h2>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Gateway URL</label>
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
          {pingStatus === "ok" && (
            <span className="text-xs text-firm-green">Gateway reachable</span>
          )}
          {pingStatus === "fail" && (
            <span className="text-xs text-firm-red">Gateway unreachable</span>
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
          saved
            ? "bg-firm-green text-black hover:bg-firm-green"
            : "bg-firm-platinum text-black hover:bg-white",
        )}
        onClick={handleSave}
      >
        {saved ? "Saved!" : "Save Settings"}
      </Button>
    </div>
  );
}
