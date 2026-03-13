/**
 * POST /api/tts
 * Body: { text: string }
 * Returns: audio/mpeg stream
 *
 * Uses local `edge-tts` CLI (Microsoft Edge TTS, free) with en-GB-RyanNeural voice.
 */

import { execFile } from "child_process";
import { unlink, readFile } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { tmpdir } from "os";
import { join } from "path";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export async function POST(req: NextRequest) {
  try {
    const { text } = (await req.json()) as { text: string; agentId?: string };
    if (!text?.trim()) {
      return NextResponse.json({ ok: false, error: "No text" }, { status: 400 });
    }

    const outPath = join(tmpdir(), `firm-tts-${Date.now()}.mp3`);
    const input = text.slice(0, 1000);

    await execFileAsync(
      "/Users/almonzerfadl/.local/bin/edge-tts",
      ["--voice", "en-GB-RyanNeural", "--text", input, "--write-media", outPath],
      { timeout: 20000 },
    );

    const audio = await readFile(outPath);
    await unlink(outPath).catch(() => {});

    return new NextResponse(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audio.length),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "TTS failed" },
      { status: 500 },
    );
  }
}
