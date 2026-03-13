"use client";

import { ArrowLeft, Send, RefreshCw, Settings, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { VoiceButton } from "@/components/agents/voice-button";
import { AGENT_ICONS, JAZZ_EMOJI } from "@/lib/agent-icons";
import { AGENTS, AGENT_SESSION_KEYS } from "@/lib/agents";
import { sendMessageToJazz } from "@/lib/gateway";
import { cn } from "@/lib/utils";

const CSUITE_ORDER = ["jazz", "cfo", "clo", "cto", "cio", "ciso", "cro", "coo"];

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

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center px-1 py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:0ms]" />
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:150ms]" />
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce [animation-delay:300ms]" />
    </div>
  );
}

export default function AgentChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const agent = AGENTS.find((a) => a.id === id);

  const [messages, setMessages] = useState<GatewayMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [liveStatus, setLiveStatus] = useState<"active" | "standby" | "offline">("standby");
  const [showInfo, setShowInfo] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const lastSpokenIdRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!agent) {
    notFound();
  }

  const sessionKey = AGENT_SESSION_KEYS[agent.id] ?? `agent:${agent.id}:webchat`;

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`/api/history?sessionKey=${encodeURIComponent(sessionKey)}&limit=60`);
      const data = (await res.json()) as { ok: boolean; messages: GatewayMessage[] };
      if (data.ok) {
        setMessages(data.messages ?? []);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [sessionKey]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    void fetchHistory();
    const id = setInterval(() => void fetchHistory(), 4000);
    return () => clearInterval(id);
  }, [fetchHistory]);

  // Auto-play TTS when new agent message arrives (if voice enabled)
  useEffect(() => {
    if (!voiceEnabled || messages.length === 0) {
      return;
    }
    const last = messages[messages.length - 1];
    if (!last) {
      return;
    }
    const isAgent = last.role === "assistant" || last.role === "agent";
    if (!isAgent) {
      return;
    }
    const msgId = last.id ?? String(last.timestamp ?? last.ts ?? "");
    if (!msgId || msgId === lastSpokenIdRef.current) {
      return;
    }
    lastSpokenIdRef.current = msgId;
    const text = extractText(last.content);
    if (!text.trim()) {
      return;
    }
    void fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })
      .then(async (res) => {
        if (!res.ok) {
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.addEventListener("ended", () => URL.revokeObjectURL(url));
        void audio.play();
      })
      .catch(() => {});
  }, [messages, voiceEnabled]);

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch("/api/agent-status");
        const data = (await res.json()) as { ok: boolean; statuses: Record<string, string> };
        if (data.ok) {
          setLiveStatus((data.statuses[agent.id] ?? "standby") as typeof liveStatus);
        }
      } catch {
        /* ignore */
      }
    };
    void fetch_();
    const id = setInterval(() => void fetch_(), 10000);
    return () => clearInterval(id);
  }, [agent.id]);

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
    await new Promise((r) => setTimeout(r, 1500));
    await fetchHistory();
    setSending(false);
    inputRef.current?.focus();
  }

  const statusColor =
    liveStatus === "active" ? "#4ADE80" : liveStatus === "offline" ? "#F87171" : "#6B7280";
  const { icon: AgentIcon, color: agentColor } = AGENT_ICONS[agent.id] ?? {
    icon: Settings,
    color: "#888",
  };
  const isJazzAgent = agent.id === "jazz";

  return (
    <div className="flex flex-col h-screen" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Sub-nav: agent switcher */}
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
          const isActive = a.id === id;
          const { icon: NavIcon, color } = AGENT_ICONS[a.id] ?? { icon: Settings, color: "#888" };
          const isJazz = a.id === "jazz";
          return (
            <button
              key={a.id}
              onClick={() => router.push(`/agents/${a.id}`)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-xs font-mono transition-colors border-b-2 shrink-0",
                isActive
                  ? "text-firm-ghost border-b-2"
                  : "text-zinc-500 border-transparent hover:text-zinc-300 hover:border-zinc-700",
              )}
              style={isActive ? { borderBottomColor: color } : {}}
            >
              {isJazz ? (
                <span className="text-sm leading-none">{JAZZ_EMOJI}</span>
              ) : (
                <NavIcon
                  size={13}
                  style={{ color: isActive ? color : undefined }}
                  strokeWidth={1.5}
                />
              )}
              <span className="uppercase tracking-wider">{a.name}</span>
              {isActive && (
                <span
                  className="w-1.5 h-1.5 rounded-full ml-0.5"
                  style={{ backgroundColor: statusColor }}
                />
              )}
            </button>
          );
        })}
        <Link
          href="/settings"
          className="ml-auto px-4 py-3 text-zinc-600 hover:text-zinc-400 transition-colors shrink-0 flex items-center gap-1.5 text-xs font-mono"
        >
          <Settings size={13} />
        </Link>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
        {/* Agent intro card — shown at top of empty chat */}
        {!loading && messages.length === 0 && (
          <div className="max-w-2xl mx-auto mt-8 space-y-5 text-center">
            <div className="flex justify-center">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: agentColor + "15", border: `1px solid ${agentColor}30` }}
              >
                {isJazzAgent ? (
                  <span className="text-5xl">{JAZZ_EMOJI}</span>
                ) : (
                  <AgentIcon size={36} style={{ color: agentColor }} strokeWidth={1.5} />
                )}
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-firm-ghost">{agent.name}</h2>
              <p className="text-sm text-zinc-500 mt-1">{agent.title}</p>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">{agent.description}</p>
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              {agent.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="text-xs px-3 py-1 rounded-full border border-zinc-800 text-zinc-500 bg-zinc-950 font-mono"
                >
                  {cap}
                </span>
              ))}
            </div>
            <p className="text-xs text-zinc-600 font-mono pt-2">{agent.domain}</p>
          </div>
        )}

        {/* Info banner (togglable) */}
        {!loading && messages.length > 0 && showInfo && (
          <div className="max-w-3xl mx-auto border border-zinc-800 rounded-xl bg-zinc-950 p-4 flex gap-4 items-start">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: agentColor + "15", border: `1px solid ${agentColor}25` }}
            >
              <AgentIcon size={18} style={{ color: agentColor }} strokeWidth={1.5} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-300 leading-relaxed mb-2">{agent.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {agent.capabilities.map((cap) => (
                  <span
                    key={cap}
                    className="text-[10px] px-2 py-0.5 rounded-full border border-zinc-800 text-zinc-500 font-mono"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => setShowInfo(false)}
              className="text-zinc-700 hover:text-zinc-400 text-xs"
            >
              ✕
            </button>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => {
          const isUser = msg.role === "user";
          const text = extractText(msg.content);
          const ts = msg.timestamp ?? msg.ts;
          if (!text) {
            return null;
          }
          return (
            <div
              key={msg.id ?? `${i}-${ts}`}
              className={cn(
                "flex gap-3 max-w-3xl",
                isUser ? "ml-auto flex-row-reverse" : "mr-auto",
              )}
            >
              {!isUser && (
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1"
                  style={{
                    backgroundColor: agentColor + "15",
                    border: `1px solid ${agentColor}25`,
                  }}
                >
                  {isJazzAgent ? (
                    <span className="text-sm leading-none">{JAZZ_EMOJI}</span>
                  ) : (
                    <AgentIcon size={13} style={{ color: agentColor }} strokeWidth={1.5} />
                  )}
                </div>
              )}
              <div
                className={cn(
                  "rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap max-w-[85%]",
                  isUser
                    ? "bg-zinc-800 text-firm-ghost rounded-br-sm"
                    : "bg-zinc-900 text-zinc-200 rounded-bl-sm border border-zinc-800",
                )}
              >
                <p>{text}</p>
                {ts && (
                  <p
                    className={cn(
                      "text-[10px] mt-1.5",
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
          <div className="flex gap-3 max-w-3xl mr-auto">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-1"
              style={{ backgroundColor: agentColor + "15", border: `1px solid ${agentColor}25` }}
            >
              {isJazzAgent ? (
                <span className="text-sm leading-none">{JAZZ_EMOJI}</span>
              ) : (
                <AgentIcon size={13} style={{ color: agentColor }} strokeWidth={1.5} />
              )}
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-bl-sm px-4 py-3">
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="shrink-0 border-t border-zinc-800 bg-black px-4 sm:px-6 py-3 sm:py-4 safe-bottom">
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          {/* Info toggle */}
          {messages.length > 0 && (
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 opacity-40 hover:opacity-80 transition-opacity"
              style={{ backgroundColor: agentColor + "10", border: `1px solid ${agentColor}20` }}
              title="Agent info"
            >
              <AgentIcon size={14} style={{ color: agentColor }} strokeWidth={1.5} />
            </button>
          )}

          {/* Voice auto-play toggle */}
          <button
            onClick={() => setVoiceEnabled((v) => !v)}
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-opacity"
            style={{
              backgroundColor: voiceEnabled ? agentColor + "20" : agentColor + "08",
              border: `1px solid ${agentColor}${voiceEnabled ? "60" : "20"}`,
              opacity: voiceEnabled ? 1 : 0.4,
            }}
            title={voiceEnabled ? "Voice on — tap to mute" : "Voice off — tap to enable"}
          >
            {voiceEnabled ? (
              <Volume2 size={14} style={{ color: agentColor }} />
            ) : (
              <VolumeX size={14} style={{ color: agentColor }} />
            )}
          </button>

          <div className="flex-1 flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-2.5 focus-within:border-zinc-600 transition-colors">
            {/* Working/idle indicator */}
            <span className="shrink-0">
              {sending ? (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-firm-green opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-firm-green" />
                </span>
              ) : (
                <span className="h-2 w-2 rounded-full bg-zinc-700 block" />
              )}
            </span>

            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder={`Message ${agent.name}...`}
              disabled={sending}
              className="flex-1 bg-transparent text-sm text-firm-ghost placeholder:text-zinc-600 focus:outline-none disabled:opacity-50"
            />

            <button
              onClick={() => void fetchHistory()}
              className="text-zinc-700 hover:text-zinc-500 transition-colors shrink-0"
              title="Refresh"
            >
              <RefreshCw size={12} />
            </button>
          </div>

          <button
            onClick={() => void sendMessage()}
            disabled={!input.trim() || sending}
            className="shrink-0 w-10 h-10 rounded-xl bg-firm-platinum text-black flex items-center justify-center hover:bg-white disabled:opacity-20 transition-all"
          >
            <Send size={15} />
          </button>

          <VoiceButton
            agentId={agent.id}
            sessionKey={sessionKey}
            agentColor={agentColor}
            onTranscribed={(text) => setInput(text)}
            onResponse={() => void fetchHistory()}
          />
        </div>

        <p className="text-center text-[10px] text-zinc-700 font-mono mt-2">
          {liveStatus === "active" ? "● ACTIVE" : "○ IDLE"} · {sessionKey}
        </p>
      </div>
    </div>
  );
}
