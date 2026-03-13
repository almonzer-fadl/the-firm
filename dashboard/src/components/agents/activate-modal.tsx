"use client";

import { useState } from "react";
import type { Agent } from "@/lib/agents";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AGENT_SESSION_KEYS } from "@/lib/agents";
import { sendMessageToJazz } from "@/lib/gateway";

interface ActivateModalProps {
  agent: Agent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ActivateModal({ agent, open, onOpenChange }: ActivateModalProps) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<"success" | "error" | null>(null);

  const handleSend = async () => {
    if (!message.trim() || !agent) {
      return;
    }
    setSending(true);
    setResult(null);
    const sessionKey = agent ? AGENT_SESSION_KEYS[agent.id] : undefined;
    const ok = await sendMessageToJazz(`[${agent?.name ?? "Agent"} task] ${message}`, sessionKey);
    setSending(false);
    setResult(ok ? "success" : "error");
    if (ok) {
      setTimeout(() => {
        onOpenChange(false);
        setMessage("");
        setResult(null);
      }, 1500);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-firm-ghost max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-firm-ghost">
            {agent?.emoji} Activate {agent?.name}
          </DialogTitle>
          <DialogDescription className="text-zinc-400 text-xs">
            Send a task to Jazz. Jazz will route it to {agent?.title}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <textarea
            className="w-full bg-zinc-900 border border-zinc-700 rounded-md px-3 py-2 text-sm text-firm-ghost placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 resize-none"
            rows={4}
            placeholder={`Describe what you need from ${agent?.name}...`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          {result === "success" && <p className="text-xs text-firm-green">Message sent to Jazz.</p>}
          {result === "error" && (
            <p className="text-xs text-firm-red">
              Could not reach Jazz. Make sure OpenClaw is running and try again.
            </p>
          )}

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              size="sm"
              className="border-zinc-700 text-zinc-400 hover:text-firm-ghost hover:bg-zinc-800"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-firm-platinum text-black hover:bg-white"
              onClick={handleSend}
              disabled={sending || !message.trim()}
            >
              {sending ? "Sending..." : "Send to Jazz"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
