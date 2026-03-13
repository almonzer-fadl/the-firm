/**
 * POST /api/tts
 * Body: { text: string, agentId?: string }
 * Returns: audio/mpeg stream
 *
 * Uses OpenClaw gateway tts.convert via WebSocket.
 */

import { NextRequest, NextResponse } from "next/server";
import { gatewayCall } from "@/lib/gateway-ws";

export async function POST(req: NextRequest) {
  try {
    const { text, agentId } = (await req.json()) as { text: string; agentId?: string };
    if (!text?.trim()) {
      return NextResponse.json({ ok: false, error: "No text" }, { status: 400 });
    }

    const result = (await gatewayCall("tts.convert", {
      text: text.slice(0, 1000), // cap to avoid huge requests
      agentId: agentId ?? "main",
    })) as { audio?: string; data?: string; url?: string } | null;

    // Gateway returns base64 audio
    const b64 =
      (result as Record<string, string>)?.audio ?? (result as Record<string, string>)?.data;

    if (b64) {
      const buf = Buffer.from(b64, "base64");
      return new NextResponse(buf, {
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Length": String(buf.length),
        },
      });
    }

    return NextResponse.json({ ok: false, error: "No audio returned from TTS" }, { status: 502 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "TTS failed" },
      { status: 500 },
    );
  }
}
