/**
 * Server-side proxy to OpenClaw gateway.
 * Avoids CORS issues — browser calls /api/gateway/* (same origin),
 * Next.js server forwards to localhost:18789.
 *
 * Special routes:
 *   POST /api/gateway?path=/send-to-jazz   — injects a system event into Jazz via CLI
 *   GET  /api/gateway?path=/health         — proxies to gateway /health
 */

import { exec } from "child_process";
import { NextRequest, NextResponse } from "next/server";
import { promisify } from "util";

const execAsync = promisify(exec);

const GATEWAY_URL = process.env.GATEWAY_URL || "http://localhost:18789";
const GATEWAY_TOKEN =
  process.env.GATEWAY_TOKEN || "9f7679c1683f838efa274570aca35c377401524cd6418076";

async function proxyRequest(req: NextRequest, method: string) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path") || "/health";

  // Special: inject message into Jazz via openclaw system event CLI
  if (path === "/send-to-jazz" && method === "POST") {
    try {
      const body = (await req.json()) as { message?: string };
      const msg = (body.message || "").replace(/"/g, '\\"').replace(/`/g, "\\`");
      if (!msg) {
        return NextResponse.json({ ok: false, error: "No message" }, { status: 400 });
      }
      await execAsync(`openclaw system event --text "${msg}" --mode now`);
      return NextResponse.json({ ok: true });
    } catch (err) {
      // Fallback — try via node path
      try {
        const body = (await req.json()) as { message?: string };
        const msg = (body.message || "").replace(/"/g, '\\"');
        await execAsync(`/usr/local/bin/openclaw system event --text "${msg}" --mode now`);
        return NextResponse.json({ ok: true });
      } catch {
        return NextResponse.json(
          { ok: false, error: err instanceof Error ? err.message : "CLI unavailable" },
          { status: 503 },
        );
      }
    }
  }

  // Sanitize path — no path traversal
  const safePath = "/" + path.replace(/^\/+/, "").replace(/\.\./g, "");
  const url = `${GATEWAY_URL}${safePath}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${GATEWAY_TOKEN}`,
    "Content-Type": "application/json",
  };

  try {
    const body = method === "POST" ? await req.text() : undefined;
    const res = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(5000) });
    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return NextResponse.json(
      { ok: res.ok, status: res.status, data },
      { status: res.ok ? 200 : res.status },
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      { status: 503 },
    );
  }
}

export async function GET(req: NextRequest) {
  return proxyRequest(req, "GET");
}

export async function POST(req: NextRequest) {
  return proxyRequest(req, "POST");
}
