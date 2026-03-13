"use client";

import { RefreshCw, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Agent } from "@/lib/agents";
import { Button } from "@/components/ui/button";
import { AGENT_SESSION_KEYS } from "@/lib/agents";
import { sendMessageToJazz } from "@/lib/gateway";
import { cn } from "@/lib/utils";

interface ContentBlock {
  type: string;
  text?: string;
}
interface GatewayMessage {
  role: string;
  content: string | ContentBlock[];
  timestamp?: number;
  ts?: number;
  id?: string;
}

function extractText(content: string | ContentBlock[]): string {
  if (typeof content === "string") {
    return content;
  }
  return content
    .filter((b) => b.type === "text" && b.text)
    .map((b) => b.text ?? "")
    .join("\n")
    .trim();
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center px-1 py-0.5">
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0ms]" />
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:150ms]" />
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:300ms]" />
    </div>
  );
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function roleLabel(role: string) {
  if (role === "user") {
    return "user";
  }
  return "agent";
}

interface AgentChatProps {
  agent: Agent;
}

export function AgentChat({ agent }: AgentChatProps) {
  const [messages, setMessages] = useState<GatewayMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionKey = AGENT_SESSION_KEYS[agent.id] ?? `agent:${agent.id}:webchat`;

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`/api/history?sessionKey=${encodeURIComponent(sessionKey)}&limit=50`);
      const data = (await res.json()) as {
        ok: boolean;
        messages: GatewayMessage[];
        error?: string;
      };
      if (data.ok) {
        setMessages(data.messages ?? []);
        setError(null);
      } else {
        setError(data.error ?? "Could not load history");
      }
    } catch {
      setError("Could not reach gateway");
    } finally {
      setLoading(false);
    }
  }, [sessionKey]);

  // Load on mount
  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  // Poll every 4s for new messages
  useEffect(() => {
    const id = setInterval(() => void fetchHistory(), 4000);
    return () => clearInterval(id);
  }, [fetchHistory]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || sending) {
      return;
    }

    setInput("");
    setSending(true);

    await sendMessageToJazz(text, sessionKey);

    // Poll immediately after sending
    await new Promise((r) => setTimeout(r, 1500));
    await fetchHistory();
    setSending(false);
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  }

  return (
    <div className="border border-zinc-800 rounded-xl bg-zinc-950 flex flex-col h-[600px]">
      {/* Header */}
      <div className="px-5 py-3 border-b border-zinc-800 flex items-center gap-3">
        {sending ? (
          <span className="inline-flex items-center gap-2 text-xs text-firm-green font-mono">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-firm-green opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-firm-green" />
            </span>
            WORKING
          </span>
        ) : (
          <span className="inline-flex items-center gap-2 text-xs text-zinc-500 font-mono">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            IDLE
          </span>
        )}
        <span className="text-zinc-800 text-xs">|</span>
        <span className="text-xs text-zinc-600 font-mono">{sessionKey}</span>
        <button
          onClick={() => void fetchHistory()}
          className="ml-auto text-zinc-700 hover:text-zinc-400 transition-colors"
          title="Refresh"
        >
          <RefreshCw size={11} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading && (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-zinc-600">Loading history...</p>
          </div>
        )}

        {!loading && error && (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-firm-red text-center">{error}</p>
          </div>
        )}

        {!loading && !error && messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-zinc-600 text-center">
              {agent.emoji} No messages yet — start the conversation
            </p>
          </div>
        )}

        {messages.map((msg, i) => {
          const isUser = roleLabel(msg.role) === "user";
          const text = extractText(msg.content);
          const ts = msg.timestamp ?? msg.ts;
          if (!text) {
            return null;
          }
          return (
            <div
              key={msg.id ?? `${i}-${ts ?? i}`}
              className={cn("flex gap-2 items-end", isUser ? "flex-row-reverse" : "flex-row")}
            >
              {!isUser && <span className="text-lg flex-shrink-0 mb-0.5">{agent.emoji}</span>}
              <div
                className={cn(
                  "max-w-[78%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap",
                  isUser
                    ? "bg-zinc-800 text-firm-ghost rounded-br-sm"
                    : "bg-zinc-900 text-zinc-300 rounded-bl-sm border border-zinc-800",
                )}
              >
                <p>{text}</p>
                {ts && (
                  <p
                    className={cn(
                      "text-[10px] mt-1",
                      isUser ? "text-zinc-500 text-right" : "text-zinc-600",
                    )}
                  >
                    {formatTime(ts)}
                  </p>
                )}
              </div>
            </div>
          );
        })}

        {sending && (
          <div className="flex gap-2 items-end">
            <span className="text-lg flex-shrink-0 mb-0.5">{agent.emoji}</span>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl rounded-bl-sm px-3 py-2">
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-5 py-4 border-t border-zinc-800 flex gap-3">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${agent.name}...`}
          disabled={sending}
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-firm-ghost placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 disabled:opacity-50 transition-colors"
        />
        <Button
          size="sm"
          onClick={() => void sendMessage()}
          disabled={!input.trim() || sending}
          className="bg-firm-platinum text-black hover:bg-white disabled:opacity-20 px-4 h-auto rounded-xl"
        >
          <Send size={14} />
        </Button>
      </div>
    </div>
  );
}
