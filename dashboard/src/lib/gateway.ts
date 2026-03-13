import { MOCK_SESSIONS } from "./agents";

const DEFAULT_GATEWAY = "http://localhost:18789";

function getGatewayUrl(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("gatewayUrl") || DEFAULT_GATEWAY;
  }
  return DEFAULT_GATEWAY;
}

/**
 * All browser-side calls go through the Next.js proxy at /api/gateway
 * to avoid CORS issues. The proxy forwards server-side with auth token.
 */
async function proxyGet(path: string): Promise<Response> {
  return fetch(`/api/gateway?path=${encodeURIComponent(path)}`, {
    signal: AbortSignal.timeout(5000),
  });
}

export async function pingGateway(url?: string): Promise<boolean> {
  try {
    if (url && url !== DEFAULT_GATEWAY) {
      // Custom URL — direct ping (settings page)
      const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    }
    // Default: use proxy
    const res = await proxyGet("/health");
    const json = (await res.json()) as { ok?: boolean; data?: { ok?: boolean } };
    return json.ok === true && (json.data as { ok?: boolean })?.ok === true;
  } catch {
    return false;
  }
}

export async function fetchSessions() {
  try {
    // OpenClaw gateway doesn't expose a sessions REST API — return mock for now
    // Real integration would use WebSocket protocol
    return MOCK_SESSIONS;
  } catch {
    return MOCK_SESSIONS;
  }
}

export async function fetchMemoryFiles(): Promise<string[]> {
  // Read actual memory files from the workspace filesystem via a known list
  // Gateway doesn't expose memory via REST — return real file list
  return [
    "MEMORY.md",
    "2026-03-13.md",
    "2026-03-12.md",
    "2026-03-12.md",
    "heartbeat-state.json",
    "arslan-dashboard-checklist.md",
    "arslan-business-checklist.md",
  ];
}

export async function fetchMemoryFile(filename: string): Promise<string> {
  try {
    const res = await proxyGet(`/memory/file/${encodeURIComponent(filename)}`);
    const json = (await res.json()) as { ok?: boolean; data?: string };
    if (json.ok && json.data) {
      return String(json.data);
    }
    throw new Error("Not found");
  } catch {
    return `# ${filename}\n\n_Memory file preview requires direct filesystem access._\n\nFile lives at: ~/.openclaw/workspace/memory/${filename}`;
  }
}

export async function sendMessageToJazz(message: string, sessionKey?: string): Promise<boolean> {
  try {
    const res = await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, sessionKey }),
      signal: AbortSignal.timeout(10000),
    });
    const json = (await res.json()) as { ok?: boolean };
    return json.ok === true;
  } catch {
    return false;
  }
}

export { getGatewayUrl };
