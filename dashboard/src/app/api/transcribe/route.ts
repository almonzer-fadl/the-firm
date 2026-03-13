/**
 * POST /api/transcribe
 * Body: FormData with audio file (webm/wav/mp4)
 * Returns: { ok: true, text: string }
 *
 * Pipes audio to local Whisper CLI for transcription.
 */

import { execFile } from "child_process";
import { writeFile, unlink, readFile } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { tmpdir } from "os";
import { join } from "path";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const audio = form.get("audio") as File | null;
    if (!audio) {
      return NextResponse.json({ ok: false, error: "No audio file" }, { status: 400 });
    }

    const bytes = await audio.arrayBuffer();
    const ext = audio.type.includes("webm") ? "webm" : audio.type.includes("mp4") ? "mp4" : "wav";
    const inputPath = join(tmpdir(), `firm-voice-${Date.now()}.${ext}`);
    const outputDir = tmpdir();

    await writeFile(inputPath, Buffer.from(bytes));

    try {
      await execFileAsync(
        "/Users/almonzerfadl/.local/bin/whisper",
        [
          inputPath,
          "--model",
          "base",
          "--output_format",
          "txt",
          "--output_dir",
          outputDir,
          "--language",
          "en",
          "--task",
          "transcribe",
        ],
        { timeout: 30000 },
      );

      // Whisper writes <filename>.txt
      const baseName = inputPath.split("/").pop()!.replace(`.${ext}`, "");
      const txtPath = join(outputDir, `${baseName}.txt`);
      const text = (await readFile(txtPath, "utf8")).trim();

      // Cleanup
      await unlink(inputPath).catch(() => {});
      await unlink(txtPath).catch(() => {});

      return NextResponse.json({ ok: true, text });
    } catch (err) {
      await unlink(inputPath).catch(() => {});
      throw err;
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Transcription failed" },
      { status: 500 },
    );
  }
}
