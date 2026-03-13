"use client";

import { Mic, MicOff, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type VoiceState = "idle" | "recording" | "silence" | "transcribing" | "sending" | "speaking";

interface VoiceButtonProps {
  agentId: string;
  sessionKey: string;
  agentColor: string;
  onTranscribed?: (text: string) => void;
  onResponse?: () => void;
}

const SILENCE_THRESHOLD = 0.01;
const SILENCE_DURATION_MS = 2500;

export function VoiceButton({
  agentId,
  sessionKey,
  agentColor,
  onTranscribed,
  onResponse,
}: VoiceButtonProps) {
  const [state, setState] = useState<VoiceState>("idle");
  const [statusText, setStatusText] = useState("");
  const [supported, setSupported] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setSupported(false);
    }
    return () => stopAll();
  }, []);

  const stopAll = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    streamRef.current = null;
    analyserRef.current = null;
    audioCtxRef.current = null;
  }, []);

  const playAudio = useCallback(
    async (text: string) => {
      setState("speaking");
      setStatusText("Speaking...");
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, agentId }),
        });
        if (!res.ok) {
          throw new Error("TTS failed");
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.addEventListener("ended", () => {
          URL.revokeObjectURL(url);
          setState("idle");
          setStatusText("");
          onResponse?.();
        });
        audio.addEventListener("error", () => {
          setState("idle");
          setStatusText("");
        });
        await audio.play();
      } catch {
        setState("idle");
        setStatusText("");
      }
    },
    [agentId, onResponse],
  );

  const processAudio = useCallback(
    async (blob: Blob) => {
      setState("transcribing");
      setStatusText("Transcribing...");

      try {
        const form = new FormData();
        form.append("audio", blob, "recording.webm");
        const res = await fetch("/api/transcribe", { method: "POST", body: form });
        const data = (await res.json()) as { ok: boolean; text?: string; error?: string };

        if (!data.ok || !data.text?.trim()) {
          setState("idle");
          setStatusText("Didn't catch that");
          setTimeout(() => setStatusText(""), 2000);
          return;
        }

        const text = data.text.trim();
        onTranscribed?.(text);
        setStatusText(`"${text.slice(0, 40)}${text.length > 40 ? "…" : ""}"`);
        setState("sending");

        // Send to agent
        const sendRes = await fetch("/api/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, sessionKey }),
        });
        const sendData = (await sendRes.json()) as { ok: boolean };
        if (!sendData.ok) {
          throw new Error("Send failed");
        }

        // Poll for response
        setStatusText("Waiting for response...");
        await new Promise((r) => setTimeout(r, 2000));
        let responseText = "";
        for (let i = 0; i < 15; i++) {
          await new Promise((r) => setTimeout(r, 1500));
          const histRes = await fetch(
            `/api/history?sessionKey=${encodeURIComponent(sessionKey)}&limit=5`,
          );
          const histData = (await histRes.json()) as {
            ok: boolean;
            messages: Array<{ role: string; content: unknown; timestamp?: number }>;
          };
          if (histData.ok && histData.messages.length > 0) {
            const last = histData.messages[histData.messages.length - 1];
            if (last.role === "assistant" || last.role === "agent") {
              const content = last.content;
              if (Array.isArray(content)) {
                responseText = (content as Array<{ type: string; text?: string }>)
                  .filter((b) => b.type === "text")
                  .map((b) => b.text ?? "")
                  .join(" ")
                  .trim();
              } else {
                responseText = String(content).trim();
              }
              if (responseText) {
                break;
              }
            }
          }
        }

        if (responseText) {
          await playAudio(responseText);
        } else {
          setState("idle");
          setStatusText("");
          onResponse?.();
        }
      } catch {
        setState("idle");
        setStatusText("Error — try again");
        setTimeout(() => setStatusText(""), 2000);
      }
    },
    [sessionKey, onTranscribed, onResponse, playAudio],
  );

  const startRecording = useCallback(async () => {
    if (state !== "idle") {
      stopAll();
      setState("idle");
      setStatusText("");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      recorder.onstop = () => {
        stopAll();
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size > 1000) {
          void processAudio(blob);
        } else {
          setState("idle");
          setStatusText("");
        }
      };

      recorder.start(100);
      setState("recording");
      setStatusText("Listening...");

      // Silence detection
      const data = new Uint8Array(analyser.frequencyBinCount);
      let silenceStart: number | null = null;

      const checkSilence = () => {
        if (!analyserRef.current) {
          return;
        }
        analyserRef.current.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length / 255;

        if (avg < SILENCE_THRESHOLD) {
          if (!silenceStart) {
            silenceStart = Date.now();
          }
          const elapsed = Date.now() - silenceStart;
          const remaining = SILENCE_DURATION_MS - elapsed;
          if (remaining <= 0) {
            setState("silence");
            setStatusText("Processing...");
            recorder.stop();
            return;
          }
          if (remaining < 1000) {
            setStatusText(`Processing in ${Math.ceil(remaining / 1000)}s...`);
          }
        } else {
          silenceStart = null;
          setStatusText("Listening...");
        }
        animFrameRef.current = requestAnimationFrame(checkSilence);
      };
      animFrameRef.current = requestAnimationFrame(checkSilence);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("Permission") || msg.includes("NotAllowed")) {
        setStatusText("Mic permission denied");
      } else if (msg.includes("NotSecureContext") || location.protocol === "http:") {
        setStatusText("HTTPS required for mic");
      } else {
        setStatusText("Mic unavailable");
      }
      setTimeout(() => setStatusText(""), 3000);
    }
  }, [state, stopAll, processAudio]);

  if (!supported) {
    return null;
  }

  const isActive = state !== "idle";
  const isLoading = ["transcribing", "sending"].includes(state);
  const isSpeaking = state === "speaking";

  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        onClick={() => void startRecording()}
        className={cn(
          "relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200",
          isActive ? "scale-110" : "hover:scale-105 active:scale-95",
        )}
        style={{
          backgroundColor: isActive ? agentColor + "25" : agentColor + "12",
          border: `1.5px solid ${agentColor}${isActive ? "80" : "30"}`,
          boxShadow: isActive ? `0 0 16px ${agentColor}30` : undefined,
        }}
        title={isActive ? "Tap to cancel" : "Hold to speak"}
      >
        {isLoading ? (
          <Loader2 size={17} style={{ color: agentColor }} className="animate-spin" />
        ) : isSpeaking ? (
          <div className="flex gap-0.5 items-end h-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-0.5 rounded-full animate-bounce"
                style={{
                  backgroundColor: agentColor,
                  height: `${[40, 70, 55, 85][i]}%`,
                  animationDelay: `${i * 100}ms`,
                }}
              />
            ))}
          </div>
        ) : state === "recording" ? (
          <Mic size={17} style={{ color: agentColor }} className="animate-pulse" />
        ) : (
          <MicOff size={17} style={{ color: agentColor + "80" }} />
        )}

        {/* Recording pulse ring */}
        {state === "recording" && (
          <span
            className="absolute inset-0 rounded-xl animate-ping opacity-20"
            style={{ backgroundColor: agentColor }}
          />
        )}
      </button>

      {statusText && (
        <p
          className="text-[9px] font-mono text-center max-w-[80px] leading-tight"
          style={{ color: agentColor + "99" }}
        >
          {statusText}
        </p>
      )}
    </div>
  );
}
